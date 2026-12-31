import {
  Camera,
  Check,
  Download,
  Printer,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { renderIdCardToPng } from '../../../lib/documentEngine'
import type {
  EmployeeIdCard,
  IdCardOrientation,
  IdCardThemePreset,
  IdCardType,
} from '../../../types/hrms'
import IdCardCanvas from './IdCardCanvas'

interface IdCardStudioTabProps {
  preselectedEmployeeId?: string
  linkedRequestId?: string
}

const THEMES: { id: IdCardThemePreset; label: string }[] = [
  { id: 'minimal-white', label: 'Minimal White' },
  { id: 'harchiq-blue', label: 'Harchiq Blue' },
  { id: 'charcoal-dark', label: 'Charcoal Dark' },
  { id: 'slate-split', label: 'Slate Split' },
]

export default function IdCardStudioTab({
  preselectedEmployeeId,
  linkedRequestId,
}: IdCardStudioTabProps) {
  const {
    role,
    currentUser,
    employees,
    assets,
    idCards,
    letterheadConfig,
    upsertIdCard,
    issueOrReissueIdCard,
    updateDocumentRequestStatus,
    logSecurityEvent,
    getEmployeeById,
  } = useHarchiq()

  const canManage = role === 'hr-admin' || role === 'it-admin'
  const isSelfOnly = role === 'employee'

  const [subMode, setSubMode] = useState<'single' | 'bulk'>('single')
  const [selectedEmpId, setSelectedEmpId] = useState<string>(
    isSelfOnly ? currentUser.id : preselectedEmployeeId ?? employees[1]?.id ?? employees[0]?.id ?? ''
  )
  const [previewSide, setPreviewSide] = useState<'front' | 'back' | 'both'>('both')
  const [notice, setNotice] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)

  // Camera capture
  const [camOpen, setCamOpen] = useState(false)
  const [camErr, setCamErr] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  // Bulk print state
  const [bulkDept, setBulkDept] = useState('All')
  const [bulkSelected, setBulkSelected] = useState<string[]>([])
  const [bulkMode, setBulkMode] = useState<'fronts' | 'backs' | 'both'>('fronts')

  useEffect(() => {
    if (isSelfOnly) {
      setSelectedEmpId(currentUser.id)
      setSubMode('single')
    } else if (preselectedEmployeeId) {
      setSelectedEmpId(preselectedEmployeeId)
    }
  }, [isSelfOnly, currentUser.id, preselectedEmployeeId])

  const selectedEmployee = getEmployeeById(selectedEmpId) ?? currentUser
  const existingCard = useMemo(
    () =>
      idCards.find((c) => c.employeeId === selectedEmployee.id && c.status === 'Active') ??
      idCards.find((c) => c.employeeId === selectedEmployee.id && c.status === 'Draft') ??
      idCards.find((c) => c.employeeId === selectedEmployee.id),
    [idCards, selectedEmployee.id]
  )

  const [draft, setDraft] = useState<EmployeeIdCard>(() =>
    existingCard ?? {
      id: `IDC-${Date.now()}`,
      employeeId: selectedEmployee.id,
      cardNumber: `HQ-ID-${selectedEmployee.id.replace(/\D/g, '').slice(-4) || '1009'}`,
      cardType: 'EMPLOYEE',
      orientation: 'portrait',
      themePreset: 'harchiq-blue',
      photoZoom: 1,
      photoFocusY: 0.35,
      showBloodGroup: false,
      showEmergencyContact: false,
      returnNote: `If found, please return to ${letterheadConfig.companyName}, ${letterheadConfig.addressLine}.`,
      validFrom: selectedEmployee.joiningDate || '2026-01-01',
      validThru: '2029-12-31',
      status: 'Draft',
      version: 1,
    }
  )

  useEffect(() => {
    if (existingCard) {
      setDraft(existingCard)
    } else {
      setDraft({
        id: `IDC-${selectedEmployee.id}-${Date.now()}`,
        employeeId: selectedEmployee.id,
        cardNumber: `HQ-ID-${selectedEmployee.id.replace(/\D/g, '').slice(-4) || '1099'}`,
        cardType: 'EMPLOYEE',
        orientation: 'portrait',
        themePreset: 'harchiq-blue',
        photoZoom: 1,
        photoFocusY: 0.35,
        showBloodGroup: false,
        showEmergencyContact: false,
        returnNote: `If found, please return to ${letterheadConfig.companyName}, ${letterheadConfig.addressLine}.`,
        validFrom: selectedEmployee.joiningDate || '2026-01-01',
        validThru: '2029-12-31',
        status: 'Draft',
        version: 1,
      })
    }
  }, [selectedEmployee.id, existingCard?.id])

  const accessCardAssets = useMemo(
    () => assets.filter((a) => a.category === 'Access Card'),
    [assets]
  )

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setCamOpen(false)
  }, [])

  useEffect(() => {
    return () => stopCamera()
  }, [stopCamera])

  const openCamera = async () => {
    setCamErr(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false,
      })
      streamRef.current = stream
      setCamOpen(true)
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          void videoRef.current.play().catch(() => {})
        }
      }, 60)
    } catch {
      setCamErr('Camera blocked or unavailable. Use Upload Photo instead.')
    }
  }

  const capturePhoto = () => {
    if (!videoRef.current) return
    const v = videoRef.current
    const side = Math.min(v.videoWidth || 480, v.videoHeight || 480)
    const sx = ((v.videoWidth || side) - side) / 2
    const sy = ((v.videoHeight || side) - side) / 2
    const canvas = document.createElement('canvas')
    canvas.width = 420
    canvas.height = 420
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.translate(420, 0)
      ctx.scale(-1, 1)
      ctx.drawImage(v, sx, sy, side, side, 0, 0, 420, 420)
      setDraft((d) => ({ ...d, photoDataUrl: canvas.toDataURL('image/jpeg', 0.88) }))
    }
    stopCamera()
  }

  const handleUploadPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((d) => ({ ...d, photoDataUrl: reader.result as string }))
      }
    }
    reader.readAsDataURL(file)
  }

  const showToast = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(null), 2600)
  }

  const handleDownloadPng = async (side: 'front' | 'back') => {
    setDownloading(true)
    try {
      const dataUrl = await renderIdCardToPng(draft, selectedEmployee, letterheadConfig, side)
      const a = document.createElement('a')
      a.href = dataUrl
      a.download = `${draft.cardNumber}-${side}.png`
      a.click()
      logSecurityEvent('ID Card PNG Exported', `${draft.cardNumber} (${side}) exported at 300 DPI.`)
      showToast(`Downloaded ${side.toUpperCase()} PNG (300 DPI CR80).`)
    } catch {
      showToast('Could not render PNG in this browser.')
    } finally {
      setDownloading(false)
    }
  }

  const handlePrintCards = () => {
    logSecurityEvent('ID Card Printed', `Printed ${subMode === 'bulk' ? `${bulkSelected.length} cards` : draft.cardNumber}.`)
    document.body.classList.add('printing-id-cards')
    window.print()
    setTimeout(() => document.body.classList.remove('printing-id-cards'), 600)
  }

  const bulkEmployees = useMemo(() => {
    return employees.filter((e) => bulkDept === 'All' || e.department === bulkDept)
  }, [employees, bulkDept])

  const getCardForEmployee = (empId: string): EmployeeIdCard => {
    const existing =
      idCards.find((c) => c.employeeId === empId && c.status === 'Active') ??
      idCards.find((c) => c.employeeId === empId)
    if (existing) return existing
    const emp = getEmployeeById(empId) ?? employees[0]
    return {
      id: `IDC-AUTO-${empId}`,
      employeeId: empId,
      cardNumber: `HQ-ID-${empId.replace(/\D/g, '').slice(-4) || '1000'}`,
      cardType: 'EMPLOYEE',
      orientation: 'landscape',
      themePreset: 'harchiq-blue',
      showBloodGroup: false,
      showEmergencyContact: false,
      validFrom: emp?.joiningDate || '2026-01-01',
      validThru: '2029-12-31',
      status: 'Draft',
      version: 1,
    }
  }

  return (
    <div className="space-y-4 p-4">
      {/* Sub-mode Toggle */}
      {canManage && (
        <div className="flex w-fit items-center gap-1 rounded-full bg-[#F4F4F4] p-0.5">
          <button
            type="button"
            onClick={() => setSubMode('single')}
            className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-medium ${
              subMode === 'single' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
            }`}
          >
            Single Card Designer
          </button>
          <button
            type="button"
            onClick={() => setSubMode('bulk')}
            className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-medium ${
              subMode === 'bulk' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
            }`}
          >
            Bulk A4 Print Sheet
          </button>
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
          {notice}
        </div>
      )}

      {subMode === 'single' ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Controls */}
          <div className="space-y-3.5 xl:col-span-5">
            {!isSelfOnly && (
              <label className="block text-[11px] text-[#6E6E6E]">
                Employee
                <select
                  value={selectedEmployee.id}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px] text-[#0D0D0D]"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name} ({e.id})
                    </option>
                  ))}
                </select>
              </label>
            )}

            {canManage && (
              <>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="text-[11px] text-[#6E6E6E]">
                    Card Type
                    <select
                      value={draft.cardType}
                      onChange={(e) => setDraft({ ...draft, cardType: e.target.value as IdCardType })}
                      className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
                    >
                      {(['EMPLOYEE', 'INTERN', 'CONTRACTOR', 'TEMP BADGE'] as IdCardType[]).map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-[11px] text-[#6E6E6E]">
                    Orientation (CR80)
                    <select
                      value={draft.orientation}
                      onChange={(e) =>
                        setDraft({ ...draft, orientation: e.target.value as IdCardOrientation })
                      }
                      className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
                    >
                      <option value="portrait">Portrait (53.98 × 85.6 mm)</option>
                      <option value="landscape">Landscape (85.6 × 53.98 mm)</option>
                    </select>
                  </label>
                </div>

                {/* Theme Presets */}
                <div>
                  <div className="mb-1 text-[11px] text-[#6E6E6E]">Theme Preset</div>
                  <div className="flex flex-wrap gap-1.5">
                    {THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDraft({ ...draft, themePreset: t.id })}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                          draft.themePreset === t.id
                            ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white'
                            : 'border-[#E5E5E5] bg-white text-[#525252]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Photo Manager */}
                <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
                  <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[#404040]">
                    <span>Photo</span>
                    <div className="flex gap-1.5">
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[10.5px] font-medium hover:bg-[#F4F4F4]">
                        <Upload className="h-3 w-3" />
                        Upload
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={handleUploadPhoto}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => void openCamera()}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[10.5px] font-medium hover:bg-[#F4F4F4]"
                      >
                        <Camera className="h-3 w-3" />
                        Camera
                      </button>
                    </div>
                  </div>

                  {camErr && <p className="mb-2 text-[11px] text-[#B45309]">{camErr}</p>}

                  {camOpen && (
                    <div className="mb-2 space-y-2">
                      <div className="relative mx-auto aspect-square w-48 overflow-hidden rounded-xl bg-black">
                        <video ref={videoRef} muted playsInline className="h-full w-full -scale-x-100 object-cover" />
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <div className="h-[72%] w-[58%] rounded-full border-2 border-white/80" />
                        </div>
                      </div>
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={capturePhoto}
                          className="rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
                        >
                          Capture
                        </button>
                        <button
                          type="button"
                          onClick={stopCamera}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px]"
                        >
                          <X className="h-3 w-3" /> Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {draft.photoDataUrl && (
                    <div className="grid grid-cols-2 gap-2 text-[10.5px] text-[#6E6E6E]">
                      <label>
                        Zoom ({(draft.photoZoom ?? 1).toFixed(1)}x)
                        <input
                          type="range"
                          min={1}
                          max={2}
                          step={0.1}
                          value={draft.photoZoom ?? 1}
                          onChange={(e) => setDraft({ ...draft, photoZoom: parseFloat(e.target.value) })}
                          className="w-full accent-[#0D0D0D]"
                        />
                      </label>
                      <label>
                        Focus Y
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={draft.photoFocusY ?? 0.35}
                          onChange={(e) => setDraft({ ...draft, photoFocusY: parseFloat(e.target.value) })}
                          className="w-full accent-[#0D0D0D]"
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Card # & Dates */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <label className="text-[11px] text-[#6E6E6E]">
                    Card #
                    <input
                      type="text"
                      value={draft.cardNumber}
                      onChange={(e) => setDraft({ ...draft, cardNumber: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-2 py-1.5 font-mono text-base sm:text-[11.5px]"
                    />
                  </label>
                  <label className="text-[11px] text-[#6E6E6E]">
                    Valid From
                    <input
                      type="date"
                      value={draft.validFrom}
                      onChange={(e) => setDraft({ ...draft, validFrom: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-2 py-1.5 text-base sm:text-[11.5px]"
                    />
                  </label>
                  <label className="text-[11px] text-[#6E6E6E]">
                    Valid Thru
                    <input
                      type="date"
                      value={draft.validThru}
                      onChange={(e) => setDraft({ ...draft, validThru: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-2 py-1.5 text-base sm:text-[11.5px]"
                    />
                  </label>
                </div>

                {accessCardAssets.length > 0 && (
                  <label className="block text-[11px] text-[#6E6E6E]">
                    Linked Access Card Asset Tag (optional)
                    <select
                      value={draft.accessCardAssetId ?? ''}
                      onChange={(e) =>
                        setDraft({ ...draft, accessCardAssetId: e.target.value || undefined })
                      }
                      className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
                    >
                      <option value="">None</option>
                      {accessCardAssets.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.id} — {a.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {/* Back-side privacy opt-ins */}
                <div className="space-y-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3 text-[11.5px]">
                  <label className="flex items-center gap-2 text-[#404040]">
                    <input
                      type="checkbox"
                      checked={draft.showBloodGroup}
                      onChange={(e) => setDraft({ ...draft, showBloodGroup: e.target.checked })}
                      className="accent-[#0D0D0D]"
                    />
                    Include Blood Group (voluntary opt-in)
                  </label>
                  {draft.showBloodGroup && (
                    <input
                      type="text"
                      placeholder="e.g., B+"
                      value={draft.bloodGroup ?? ''}
                      onChange={(e) => setDraft({ ...draft, bloodGroup: e.target.value })}
                      className="w-28 rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 text-base sm:text-[12px]"
                    />
                  )}
                  <label className="flex items-center gap-2 text-[#404040]">
                    <input
                      type="checkbox"
                      checked={draft.showEmergencyContact}
                      onChange={(e) => setDraft({ ...draft, showEmergencyContact: e.target.checked })}
                      className="accent-[#0D0D0D]"
                    />
                    Include Emergency Contact on back
                  </label>
                  {draft.showEmergencyContact && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        placeholder="Contact name"
                        value={draft.emergencyContactName ?? ''}
                        onChange={(e) => setDraft({ ...draft, emergencyContactName: e.target.value })}
                        className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 text-base sm:text-[12px]"
                      />
                      <input
                        type="text"
                        placeholder="+91 98XXXXXXXX"
                        value={draft.emergencyContactPhone ?? ''}
                        onChange={(e) => setDraft({ ...draft, emergencyContactPhone: e.target.value })}
                        className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 text-base sm:text-[12px]"
                      />
                    </div>
                  )}
                  <p className="text-[10.5px] text-[#6E6E6E]">
                    For privacy, Aadhaar, PAN, and Passport numbers are never printed on ID cards.
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      upsertIdCard({ ...draft, status: 'Draft' })
                      showToast(`Saved draft ${draft.cardNumber}.`)
                    }}
                    className="rounded-full border border-[#E5E5E5] bg-white px-3.5 py-2 text-[12px] font-medium hover:bg-[#F4F4F4]"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      issueOrReissueIdCard(draft, existingCard?.status === 'Active' ? 'Reissued from ID Card Studio' : undefined)
                      if (linkedRequestId) {
                        updateDocumentRequestStatus(linkedRequestId, 'Issued', `Card ${draft.cardNumber} issued.`)
                      }
                      showToast(`Card ${draft.cardNumber} activated.`)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#1554BE]"
                  >
                    {existingCard?.status === 'Active' ? <RefreshCw className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
                    {existingCard?.status === 'Active' ? 'Reissue New Version' : 'Issue / Activate'}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Preview Stage */}
          <div className="space-y-3 xl:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3 py-2">
              <div className="flex rounded-full bg-white p-0.5 ring-1 ring-[#E5E5E5]">
                {(['front', 'back', 'both'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPreviewSide(s)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${
                      previewSide === s ? 'bg-[#0D0D0D] text-white' : 'text-[#6E6E6E]'
                    }`}
                  >
                    {s === 'both' ? 'Side-by-Side' : s}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => void handleDownloadPng('front')}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium hover:bg-[#F4F4F4]"
                >
                  <Download className="h-3 w-3" /> Front PNG
                </button>
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => void handleDownloadPng('back')}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium hover:bg-[#F4F4F4]"
                >
                  <Download className="h-3 w-3" /> Back PNG
                </button>
                <button
                  type="button"
                  onClick={handlePrintCards}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white"
                >
                  <Printer className="h-3 w-3" /> Print CR80
                </button>
              </div>
            </div>

            <div
              id="printable-id-cards"
              className="flex flex-wrap items-center justify-center gap-5 rounded-2xl border border-[#EDEDED] bg-[#F4F4F4] p-6"
            >
              {(previewSide === 'front' || previewSide === 'both') && (
                <IdCardCanvas card={draft} employee={selectedEmployee} brand={letterheadConfig} side="front" />
              )}
              {(previewSide === 'back' || previewSide === 'both') && (
                <IdCardCanvas card={draft} employee={selectedEmployee} brand={letterheadConfig} side="back" />
              )}
            </div>
          </div>
        </div>
      ) : (
        /* BULK A4 PRINT SHEET */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={bulkDept}
                onChange={(e) => setBulkDept(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
              >
                <option value="All">All Departments</option>
                {Array.from(new Set(employees.map((e) => e.department))).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={() =>
                  setBulkSelected(
                    bulkSelected.length === bulkEmployees.length ? [] : bulkEmployees.map((e) => e.id)
                  )
                }
                className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11.5px] font-medium"
              >
                {bulkSelected.length === bulkEmployees.length ? 'Clear All' : 'Select All'}
              </button>
              <select
                value={bulkMode}
                onChange={(e) => setBulkMode(e.target.value as 'fronts' | 'backs' | 'both')}
                className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
              >
                <option value="fronts">Fronts Only</option>
                <option value="backs">Backs Only</option>
                <option value="both">Front + Back Pairs</option>
              </select>
            </div>
            <button
              type="button"
              disabled={bulkSelected.length === 0}
              onClick={handlePrintCards}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-4 py-1.5 text-[12px] font-medium text-white disabled:opacity-40"
            >
              <Printer className="h-3.5 w-3.5" />
              Print A4 Sheet ({bulkSelected.length})
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {bulkEmployees.map((e) => {
              const checked = bulkSelected.includes(e.id)
              return (
                <label
                  key={e.id}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[11.5px] ${
                    checked ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white' : 'border-[#E5E5E5] bg-white text-[#404040]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setBulkSelected((prev) =>
                        prev.includes(e.id) ? prev.filter((id) => id !== e.id) : [...prev, e.id]
                      )
                    }
                    className="hidden"
                  />
                  {e.name}
                </label>
              )
            })}
          </div>

          {bulkSelected.length > 0 && (
            <div
              id="printable-id-cards"
              className="flex flex-wrap gap-4 rounded-xl border border-[#E5E5E5] bg-white p-5"
            >
              {bulkSelected.map((id) => {
                const emp = getEmployeeById(id)
                if (!emp) return null
                const card = getCardForEmployee(id)
                return (
                  <div key={id} className="flex gap-2 rounded-lg border border-dashed border-[#CBD5E1] p-2">
                    {(bulkMode === 'fronts' || bulkMode === 'both') && (
                      <IdCardCanvas card={card} employee={emp} brand={letterheadConfig} side="front" compact />
                    )}
                    {(bulkMode === 'backs' || bulkMode === 'both') && (
                      <IdCardCanvas card={card} employee={emp} brand={letterheadConfig} side="back" compact />
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
