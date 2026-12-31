import {
  Camera,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  MapPin,
  RefreshCw,
  RotateCcw,
  ScanFace,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getInitials, useHarchiq } from '../../data/harchiqStore'
import {
  captureFrameDataUrl,
  checkFaceCentered,
  computeFrameSignature,
  createDemoSnapshotSvg,
  startFrontCamera,
  stopCameraStream,
  verifyFaceWithBackend,
} from '../../lib/attendanceVerifier'
import {
  evaluateLocationAgainstGeofences,
  formatAccuracy,
  formatCoordPair,
  formatDistance,
  formatDurationSince,
  getCurrentPositionHighAccuracy,
  reverseGeocodeLocation,
  type GeofenceEvaluation,
} from '../../lib/geoUtils'
import type { AttendancePunch, SmartAttendanceTab } from '../../types/hrms'

interface SmartAttendanceCardProps {
  initialTab?: SmartAttendanceTab
  onRunPrompt: (prompt: string) => void
}

export default function SmartAttendanceCard({
  initialTab = 'punch',
  onRunPrompt,
}: SmartAttendanceCardProps) {
  const {
    role,
    currentUser,
    employees,
    geofences,
    faceEnrollments,
    attendancePunches,
    enrollFace,
    resetFaceEnrollment,
    recordAttendancePunch,
    updatePunchApproval,
    getEmployeeById,
  } = useHarchiq()

  const [tab, setTab] = useState<SmartAttendanceTab>(
    initialTab === 'locations' ? 'punch' : initialTab
  )
  const [camError, setCamError] = useState<string | null>(null)
  const [camReady, setCamReady] = useState(false)
  const [verifying, setVerifying] = useState(false)
  const [scanProgress, setScanProgress] = useState(0)
  const [faceStepMsg, setFaceStepMsg] = useState<string | null>(null)
  const [demoMode, setDemoMode] = useState(false)
  const [remoteReason, setRemoteReason] = useState('')
  const [markAsRemote, setMarkAsRemote] = useState(false)
  const [lastResult, setLastResult] = useState<AttendancePunch | null>(null)

  // GPS state
  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsError, setGpsError] = useState<string | null>(null)
  const [coords, setCoords] = useState<{
    lat: number
    lng: number
    acc: number
    alt: number | null
  } | null>(null)
  const [realAddress, setRealAddress] = useState<string>('')
  const [geoEval, setGeoEval] = useState<GeofenceEvaluation | null>(null)

  // Logs filter & snapshot preview modal
  const [logFilter, setLogFilter] = useState<'all' | 'inside' | 'remote' | 'flagged'>('all')
  const [previewPunch, setPreviewPunch] = useState<AttendancePunch | null>(null)
  const [csvNotice, setCsvNotice] = useState(false)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const enrolled = faceEnrollments[currentUser.id]

  // Determine active user's latest punch today
  const myLatestPunch = useMemo(
    () => attendancePunches.find((p) => p.employeeId === currentUser.id) ?? null,
    [attendancePunches, currentUser.id]
  )
  const isCheckedIn = currentUser.checkedInToday === true
  const nextPunchType: 'check-in' | 'check-out' = isCheckedIn ? 'check-out' : 'check-in'
  const workingDuration =
    isCheckedIn && myLatestPunch?.type === 'check-in'
      ? formatDurationSince(myLatestPunch.isoTime)
      : null

  const cleanupCamera = useCallback(() => {
    stopCameraStream(streamRef.current)
    streamRef.current = null
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCamReady(false)
  }, [])

  const startCamera = useCallback(async () => {
    cleanupCamera()
    setCamError(null)
    try {
      const stream = await startFrontCamera()
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => {})
      }
      setCamReady(true)
    } catch {
      setCamError('Camera access was blocked or unavailable. You can open in a new tab or use Demo Punch below.')
      setCamReady(false)
    }
  }, [cleanupCamera])

  const fetchGps = useCallback(async () => {
    setGpsLoading(true)
    setGpsError(null)
    try {
      const pos = await getCurrentPositionHighAccuracy()
      setCoords({
        lat: pos.latitude,
        lng: pos.longitude,
        acc: pos.accuracyMeters,
        alt: pos.altitudeMeters,
      })
      setGeoEval(evaluateLocationAgainstGeofences(pos.latitude, pos.longitude, geofences))
      const place = await reverseGeocodeLocation(pos.latitude, pos.longitude)
      setRealAddress(place)
    } catch {
      setGpsError('Location unavailable or blocked. Retry GPS or enable Demo Punch for testing.')
      setCoords(null)
      setRealAddress('')
      setGeoEval(null)
    } finally {
      setGpsLoading(false)
    }
  }, [geofences])

  // Start/stop camera cleanly based on tab & demo mode
  useEffect(() => {
    if (tab === 'punch' && !demoMode) {
      void startCamera()
      void fetchGps()
    } else {
      cleanupCamera()
    }
    return () => {
      cleanupCamera()
    }
  }, [tab, demoMode, startCamera, fetchGps, cleanupCamera])

  // Re-evaluate geofence when admin edits HQ coordinates/radius
  useEffect(() => {
    if (coords) {
      setGeoEval(evaluateLocationAgainstGeofences(coords.lat, coords.lng, geofences))
    }
  }, [geofences, coords])

  const runProgress = async () => {
    setScanProgress(0)
    for (let p = 10; p <= 100; p += 15) {
      setScanProgress(p)
      await new Promise((r) => setTimeout(r, 180))
    }
  }

  const handleEnrollFace = async () => {
    if (!videoRef.current || !camReady) return
    setVerifying(true)
    setFaceStepMsg('Hold still & center your face...')
    await runProgress()

    const check = await checkFaceCentered(videoRef.current)
    if (!check.faceCentered) {
      setFaceStepMsg(check.reason ?? 'Could not verify face framing.')
      setVerifying(false)
      setScanProgress(0)
      return
    }

    const sig = computeFrameSignature(videoRef.current)
    const dataUrl = captureFrameDataUrl(videoRef.current)
    enrollFace({
      employeeId: currentUser.id,
      templateId: `TPL-${currentUser.id}-${Date.now()}`,
      referenceDataUrl: dataUrl,
      signature: sig.signature,
      enrolledAt: new Date().toISOString().slice(0, 10),
    })
    setFaceStepMsg('Face enrolled (Prototype Verification Mode)')
    setVerifying(false)
    setScanProgress(0)
  }

  const handleVerifyAndPunch = async () => {
    const nowTime = new Date()
      .toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
      .toUpperCase()

    // Explicit Demo Simulation mode (never pretends a real scan occurred)
    if (demoMode) {
      const punch = recordAttendancePunch({
        employeeId: currentUser.id,
        type: nextPunchType,
        timestamp: nowTime,
        isoTime: new Date().toISOString(),
        snapshotDataUrl: createDemoSnapshotSvg(getInitials(currentUser.name)),
        faceStatus: 'simulated',
        verificationMode: 'demo-simulation',
        latitude: geofences[0]?.latitude ?? null,
        longitude: geofences[0]?.longitude ?? null,
        accuracyMeters: 15,
        distanceMeters: 42,
        branchName: geofences[0]?.name ?? 'Jaipur HQ',
        locationStatus: markAsRemote ? 'remote' : 'demo',
        note: markAsRemote ? remoteReason.trim() : 'Demo simulation punch (testing only)',
        approvalStatus: markAsRemote ? 'Pending' : 'Approved',
        frontCamera: false,
        faceCentered: false,
      })
      setLastResult(punch)
      setRemoteReason('')
      return
    }

    if (!videoRef.current || !camReady || !enrolled) return

    const lowAcc = coords ? coords.acc > 150 : false
    const outside = geoEval ? !geoEval.isInside : true
    const remoteAllowed =
      currentUser.workMode !== 'On-site' || Boolean(geoEval?.nearest.allowRemote)

    if (outside && !markAsRemote) {
      setFaceStepMsg('Outside geofence. Enable "Remote / Field" with a reason to proceed.')
      return
    }
    if (markAsRemote && !remoteReason.trim()) {
      setFaceStepMsg('Please enter a short reason for remote / field check-in.')
      return
    }
    if (outside && !remoteAllowed && !markAsRemote) {
      setFaceStepMsg('On-site employees must be inside the office geofence.')
      return
    }

    setVerifying(true)
    setFaceStepMsg('Hold still & center your face...')
    await runProgress()

    const check = await checkFaceCentered(videoRef.current)
    if (!check.faceCentered) {
      setFaceStepMsg(check.reason ?? 'Face check failed. Please retry.')
      setVerifying(false)
      setScanProgress(0)
      return
    }

    const sig = computeFrameSignature(videoRef.current)
    const snapshot = captureFrameDataUrl(videoRef.current)
    const verifyRes = await verifyFaceWithBackend(
      {
        liveFrameDataUrl: snapshot,
        enrolledTemplateId: enrolled.templateId,
        timestamp: new Date().toISOString(),
      },
      sig.signature,
      enrolled.signature
    )

    if (!verifyRes.matched) {
      setFaceStepMsg('Face mismatch in prototype check. Try better lighting or re-enroll.')
      setVerifying(false)
      setScanProgress(0)
      return
    }

    // Turn off camera LED immediately after capture
    cleanupCamera()

    const punch = recordAttendancePunch({
      employeeId: currentUser.id,
      type: nextPunchType,
      timestamp: nowTime,
      isoTime: new Date().toISOString(),
      snapshotDataUrl: snapshot,
      faceStatus: 'verified',
      verificationMode: verifyRes.mode,
      latitude: coords?.lat ?? null,
      longitude: coords?.lng ?? null,
      accuracyMeters: coords?.acc ?? null,
      distanceMeters: geoEval?.distanceMeters ?? null,
      branchName: geoEval?.nearest.name ?? 'Jaipur HQ',
      locationStatus: markAsRemote
        ? 'remote'
        : lowAcc
        ? 'low-accuracy'
        : geoEval?.isInside
        ? 'inside'
        : 'outside',
      note: markAsRemote ? remoteReason.trim() : undefined,
      approvalStatus: markAsRemote || lowAcc ? 'Pending' : 'Approved',
      frontCamera: true,
      faceCentered: true,
    })

    setLastResult(punch)
    setVerifying(false)
    setScanProgress(0)
    setFaceStepMsg(null)
    setRemoteReason('')
  }

  // Scoped logs by role
  const visibleLogs = useMemo(() => {
    let base = attendancePunches
    if (role === 'employee' || role === 'it-admin') {
      base = base.filter((p) => p.employeeId === currentUser.id)
    } else if (role === 'manager') {
      const reportIds = new Set(
        employees.filter((e) => e.managerId === currentUser.id).map((e) => e.id)
      )
      reportIds.add(currentUser.id)
      base = base.filter((p) => reportIds.has(p.employeeId))
    }

    if (logFilter === 'inside') return base.filter((p) => p.locationStatus === 'inside')
    if (logFilter === 'remote') return base.filter((p) => p.locationStatus === 'remote')
    if (logFilter === 'flagged')
      return base.filter(
        (p) =>
          p.locationStatus === 'outside' ||
          p.locationStatus === 'low-accuracy' ||
          p.faceStatus === 'simulated' ||
          p.approvalStatus === 'Pending'
      )
    return base
  }, [attendancePunches, role, currentUser.id, employees, logFilter])

  const handleExportCsv = () => {
    const header = 'ID,Employee,Type,Time,Branch,DistanceM,LocationStatus,Approval\n'
    const rows = visibleLogs
      .map((p) => {
        const emp = getEmployeeById(p.employeeId)
        return `${p.id},"${emp?.name ?? p.employeeId}",${p.type},${p.timestamp},"${p.branchName}",${p.distanceMeters ?? ''},${p.locationStatus},${p.approvalStatus}`
      })
      .join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'ofc360-attendance-logs.csv'
    a.click()
    URL.revokeObjectURL(url)
    setCsvNotice(true)
    setTimeout(() => setCsvNotice(false), 1800)
  }

  const isLowAccuracy = coords ? coords.acc > 150 : false
  const isOutside = geoEval ? !geoEval.isInside : false
  const canPunchReal =
    Boolean(enrolled) &&
    camReady &&
    !verifying &&
    ((geoEval?.isInside && !isLowAccuracy) || (markAsRemote && remoteReason.trim().length > 0))
  const canPunch = demoMode
    ? !markAsRemote || remoteReason.trim().length > 0
    : canPunchReal

  const shiftBadge = isCheckedIn
    ? `Checked In · ${currentUser.checkInTime ?? ''}${workingDuration ? ` (${workingDuration})` : ''}`
    : myLatestPunch?.type === 'check-out'
    ? `Checked Out · ${myLatestPunch.timestamp}`
    : 'Not Checked In'

  const faceStatusLabel = demoMode
    ? 'Demo Mode'
    : !enrolled
    ? 'Enroll First'
    : verifying
    ? 'Scanning'
    : camReady
    ? 'Ready'
    : 'Pending'

  const locationStatusLabel = demoMode
    ? 'Demo GPS'
    : gpsLoading
    ? 'Locating...'
    : markAsRemote
    ? 'Remote Mode'
    : isLowAccuracy
    ? 'Low Accuracy'
    : geoEval
    ? geoEval.isInside
      ? `Inside ${geoEval.nearest.radiusMeters}m`
      : 'Outside Geofence'
    : 'Unavailable'

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDEDED] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">Smart Attendance</h3>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
              isCheckedIn
                ? 'bg-[#F0FDF4] text-[#15803D]'
                : 'bg-[#F4F4F4] text-[#525252]'
            }`}
          >
            {shiftBadge}
          </span>
        </div>

        {/* Compact Tabs */}
        <div className="no-scrollbar flex max-w-full items-center gap-0.5 overflow-x-auto rounded-full bg-[#F4F4F4] p-0.5">
          {(['punch', 'logs'] as SmartAttendanceTab[]).map((t) => {
            const active = tab === t
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium capitalize transition-colors ${
                  active ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E] hover:text-[#0D0D0D]'
                }`}
              >
                {t}
              </button>
            )
          })}
        </div>
      </div>

      {/* TAB 1: PUNCH */}
      {tab === 'punch' && (
        <div className="p-4 sm:p-5">
          {lastResult && (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3.5 py-2.5 text-[12px] text-[#15803D]">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {lastResult.type === 'check-in' ? 'Checked in' : 'Checked out'} at{' '}
                  <strong>{lastResult.timestamp}</strong> · {lastResult.branchName}
                  {lastResult.approvalStatus === 'Pending' ? ' (Pending Approval)' : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTab('logs')}
                  className="text-[11px] font-medium underline"
                >
                  View Logs
                </button>
                <button
                  type="button"
                  onClick={() => onRunPrompt('Show my dashboard')}
                  className="text-[11px] font-medium underline"
                >
                  Dashboard
                </button>
              </div>
            </div>
          )}

          {/* Camera Preview Area */}
          {!demoMode ? (
            <div className="relative mx-auto max-h-[380px] w-full max-w-[380px] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#171717] aspect-[3/4] sm:max-h-[340px] sm:aspect-[4/3]">
              <video
                ref={videoRef}
                muted
                playsInline
                className="h-full w-full -scale-x-100 object-cover"
              />

              {/* Oval Face Alignment Guide */}
              {camReady && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div
                    className={`h-[68%] w-[48%] rounded-full border-2 transition-colors ${
                      verifying
                        ? 'border-[#1A63DB] shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]'
                        : 'border-white/75 shadow-[0_0_0_9999px_rgba(0,0,0,0.18)]'
                    }`}
                  />
                </div>
              )}

              {/* Verification Progress Bar */}
              {verifying && (
                <div className="absolute inset-x-4 bottom-3 rounded-full bg-white/90 p-1 backdrop-blur-sm">
                  <div
                    className="h-1.5 rounded-full bg-[#1A63DB] transition-all duration-150"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>
              )}

              {/* Camera Error / Blocked Fallback */}
              {camError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#FAFAFA] p-5 text-center">
                  <Camera className="h-7 w-7 text-[#8E8E8E]" strokeWidth={1.6} />
                  <p className="mt-2.5 text-[12px] leading-relaxed text-[#525252]">
                    {camError}
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => void startCamera()}
                      className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
                    >
                      Retry Camera
                    </button>
                    <a
                      href={typeof window !== 'undefined' ? window.location.href : '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
                    >
                      <ExternalLink className="h-3 w-3" />
                      New Tab
                    </a>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#D4D4D4] bg-[#FAFAFA] px-5 py-8 text-center">
              <ScanFace className="h-7 w-7 text-[#6E6E6E]" strokeWidth={1.6} />
              <div className="mt-2 text-[13px] font-medium text-[#0D0D0D]">
                Demo Punch Simulation Active
              </div>
              <p className="mt-1 text-[11px] text-[#6E6E6E]">
                Testing only — no real camera frame or GPS verification is claimed.
              </p>
            </div>
          )}

          {/* Compact 2-Step Status Pill */}
          <div className="mx-auto mt-3 flex w-fit flex-wrap items-center justify-center gap-2 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[#0D0D0D]">
              <ScanFace className="h-3.5 w-3.5 text-[#1A63DB]" />
              <strong>Face:</strong> {faceStatusLabel}
            </span>
            <span className="text-[#D4D4D4]">·</span>
            <span className="inline-flex items-center gap-1.5 text-[#0D0D0D]">
              <MapPin className="h-3.5 w-3.5 text-[#1A63DB]" />
              <strong>Location:</strong> {locationStatusLabel}
            </span>
          </div>

          {faceStepMsg && (
            <p className="mt-2 text-center text-[12px] text-[#525252]">{faceStepMsg}</p>
          )}

          {/* Real GPS Details Row */}
          {!demoMode && (
            <div className="mt-3 flex flex-wrap items-start justify-between gap-2.5 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5 text-[12px]">
              <div className="min-w-0 flex-1 space-y-0.5">
                {gpsError ? (
                  <span className="text-[#B45309]">{gpsError}</span>
                ) : coords ? (
                  <>
                    <div className="font-semibold text-[#0D0D0D]">
                      {realAddress || 'Current GPS Location'}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] tabular-nums text-[#525252]">
                      <span>{formatCoordPair(coords.lat, coords.lng)}</span>
                      {coords.alt !== null && (
                        <>
                          <span className="text-[#D4D4D4]">·</span>
                          <span>Alt: {coords.alt} m</span>
                        </>
                      )}
                      <span className="text-[#D4D4D4]">·</span>
                      <span>Acc: {formatAccuracy(coords.acc)}</span>
                    </div>
                    {geoEval && (
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#6E6E6E]">
                        <span>
                          Nearest: <strong className="font-medium text-[#0D0D0D]">{geoEval.nearest.name}</strong> ·{' '}
                          {formatDistance(geoEval.distanceMeters)}
                        </span>
                        <span className="text-[#D4D4D4]">·</span>
                        <a
                          href={`https://www.google.com/maps?q=${coords.lat},${coords.lng}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#1A63DB] hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          Open in Maps
                        </a>
                      </div>
                    )}
                    {coords.acc > 500 && (
                      <div className="pt-0.5 text-[11px] text-[#B45309]">
                        Browser gave coarse IP/Wi-Fi location ({formatAccuracy(coords.acc)}). Enable
                        Windows Location / GPS or open on mobile for your exact street location.
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-[#6E6E6E]">Detecting real GPS location & coordinates...</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => void fetchGps()}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
              >
                <RefreshCw className={`h-3 w-3 ${gpsLoading ? 'animate-spin' : ''}`} />
                Retry GPS
              </button>
            </div>
          )}

          {/* Remote / Field Option */}
          {(isOutside || markAsRemote) && (
            <div className="mt-3 rounded-xl border border-[#FEF3C7] bg-[#FFFBEB] p-3 text-[12px]">
              <label className="flex items-center gap-2 font-medium text-[#92400E]">
                <input
                  type="checkbox"
                  checked={markAsRemote}
                  onChange={(e) => setMarkAsRemote(e.target.checked)}
                  className="accent-[#171717]"
                />
                <span>Check in as Remote / Field (Pending Manager Approval)</span>
              </label>
              {markAsRemote && (
                <input
                  type="text"
                  value={remoteReason}
                  onChange={(e) => setRemoteReason(e.target.value)}
                  placeholder="Enter brief reason (e.g., Client visit in Vaishali Nagar)"
                  className="mt-2 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-[12px] text-[#0D0D0D] focus:border-[#171717] focus:outline-none"
                />
              )}
            </div>
          )}

          {/* Bottom Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] text-[#6E6E6E]">
              <input
                type="checkbox"
                checked={demoMode}
                onChange={(e) => setDemoMode(e.target.checked)}
                className="accent-[#171717]"
              />
              <span>Simulate Demo Punch (Testing Only)</span>
            </label>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              {!demoMode && !enrolled ? (
                <button
                  type="button"
                  disabled={!camReady || verifying}
                  onClick={() => void handleEnrollFace()}
                  className="min-h-[48px] w-full rounded-full bg-[#1A63DB] px-5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1554BE] disabled:opacity-45 sm:min-h-[36px] sm:w-auto sm:text-[12px]"
                >
                  {verifying ? 'Capturing...' : 'Enroll My Face'}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!canPunch}
                  onClick={() => void handleVerifyAndPunch()}
                  className="min-h-[48px] w-full rounded-full bg-[#1A63DB] px-5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#1554BE] disabled:opacity-45 sm:min-h-[36px] sm:w-auto sm:text-[12px]"
                >
                  {verifying
                    ? 'Verifying...'
                    : `Verify & ${nextPunchType === 'check-in' ? 'Check In' : 'Check Out'}`}
                </button>
              )}
            </div>
          </div>

          <p className="mt-2.5 text-[10px] text-[#8E8E8E]">
            Prototype Verification Mode · Plugs directly into backend face recognition adapter when deployed.
          </p>
        </div>
      )}

      {/* TAB 2: LOGS */}
      {tab === 'logs' && (
        <div className="p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {(['all', 'inside', 'remote', 'flagged'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setLogFilter(f)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                    logFilter === f
                      ? 'border-[#171717] bg-[#171717] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#525252] hover:bg-[#F4F4F4]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {(role === 'hr-admin' || role === 'executive') && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
              >
                {csvNotice ? <Check className="h-3 w-3 text-[#15803D]" /> : <Download className="h-3 w-3" />}
                {csvNotice ? 'Exported' : 'Export CSV'}
              </button>
            )}
          </div>

          <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
            {visibleLogs.map((p) => {
              const emp = getEmployeeById(p.employeeId)
              const canApprove =
                (role === 'hr-admin' || role === 'manager') && p.approvalStatus === 'Pending'
              return (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-[12px]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {p.snapshotDataUrl ? (
                      <button
                        type="button"
                        onClick={() => setPreviewPunch(p)}
                        className="h-9 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E5E5E5]"
                        title="View snapshot"
                      >
                        <img
                          src={p.snapshotDataUrl}
                          alt="Punch snapshot"
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F4F4] text-[10px] font-semibold text-[#171717]">
                        {getInitials(emp?.name ?? p.employeeId)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 font-medium text-[#0D0D0D]">
                        <span className="truncate">{emp?.name ?? p.employeeId}</span>
                        <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] capitalize text-[#525252]">
                          {p.type}
                        </span>
                        <span className="text-[11px] tabular-nums text-[#6E6E6E]">
                          {p.timestamp}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#6E6E6E]">
                        {p.branchName} · {formatDistance(p.distanceMeters)} ·{' '}
                        <span className="capitalize">{p.locationStatus}</span>
                        {p.faceStatus === 'simulated' ? ' · Demo' : ''}
                      </div>
                      {role === 'it-admin' && (
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-[#8E8E8E]">
                          <ShieldCheck className="h-3 w-3" />
                          Front Cam: {p.frontCamera ? 'Yes' : 'No'} · Centered:{' '}
                          {p.faceCentered ? 'Yes' : 'No'} · Acc: ±{p.accuracyMeters ?? '—'}m
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        p.approvalStatus === 'Approved'
                          ? 'bg-[#F0FDF4] text-[#15803D]'
                          : p.approvalStatus === 'Rejected'
                          ? 'bg-[#FEF2F2] text-[#DC2626]'
                          : 'bg-[#FFFBEB] text-[#B45309]'
                      }`}
                    >
                      {p.approvalStatus}
                    </span>

                    {canApprove && (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updatePunchApproval(p.id, 'Approved')}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E5E5E5] text-[#15803D] hover:bg-[#F0FDF4]"
                          aria-label="Approve punch"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updatePunchApproval(p.id, 'Rejected')}
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E5E5E5] text-[#DC2626] hover:bg-[#FEF2F2]"
                          aria-label="Reject punch"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )}

                    {role === 'hr-admin' && faceEnrollments[p.employeeId] && (
                      <button
                        type="button"
                        onClick={() => resetFaceEnrollment(p.employeeId)}
                        title="Reset enrolled face"
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E5E5E5] text-[#6E6E6E] hover:bg-[#F4F4F4] hover:text-[#0D0D0D]"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
            {visibleLogs.length === 0 && (
              <div className="px-4 py-8 text-center text-[12px] text-[#6E6E6E]">
                No attendance logs match this filter.
              </div>
            )}
          </div>

          {/* Snapshot Preview Modal */}
          {previewPunch && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
              onClick={() => setPreviewPunch(null)}
            >
              <div
                className="w-full max-w-[360px] rounded-2xl bg-white p-4 shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#0D0D0D]">
                    {getEmployeeById(previewPunch.employeeId)?.name} · {previewPunch.timestamp}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewPunch(null)}
                    className="rounded-full p-1 text-[#6E6E6E] hover:bg-[#F4F4F4]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <img
                  src={previewPunch.snapshotDataUrl}
                  alt="Attendance verification snapshot"
                  className="w-full rounded-xl border border-[#E5E5E5]"
                />
                <p className="mt-2 text-[11px] text-[#6E6E6E]">
                  {previewPunch.branchName} · {formatDistance(previewPunch.distanceMeters)} · Mode:{' '}
                  {previewPunch.verificationMode}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
