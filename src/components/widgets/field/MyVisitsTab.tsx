import { CheckCircle2, MapPin, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { VisitOutcome } from '../../../types/hrms'

const OUTCOMES: VisitOutcome[] = [
  'Interested',
  'Follow-Up Scheduled',
  'Proposal Sent',
  'Closed Won',
  'Support Resolved',
  'Not Available',
]

export default function MyVisitsTab() {
  const { fieldClients, fieldVisits, checkInFieldVisit, checkOutFieldVisit } = useHarchiq()
  const [selectedClientId, setSelectedClientId] = useState(fieldClients[0]?.id ?? '')
  const [simulateMode, setSimulateMode] = useState(false)
  const [capturedLoc, setCapturedLoc] = useState<{
    lat: number
    lng: number
    accuracyM: number
    label: string
  } | null>(null)
  const [locStatus, setLocStatus] = useState<string>('')
  const [checkoutId, setCheckoutId] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<VisitOutcome>('Interested')
  const [notes, setNotes] = useState('')
  const [followUpDate, setFollowUpDate] = useState('2027-01-06')

  const handleCaptureLocation = () => {
    if (simulateMode || !navigator.geolocation) {
      setCapturedLoc({
        lat: 26.9124,
        lng: 75.7873,
        accuracyM: 25,
        label: 'MI Road, Jaipur (Demo)',
      })
      setLocStatus('Simulated demo coordinates ready.')
      return
    }
    setLocStatus('Capturing location once…')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCapturedLoc({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyM: Math.round(pos.coords.accuracy),
          label: `${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`,
        })
        setLocStatus(`Captured (±${Math.round(pos.coords.accuracy)} m).`)
      },
      () => {
        setLocStatus('GPS blocked — toggle "Simulate Demo Visit Check-In" to test.')
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  const handleCheckIn = () => {
    const client = fieldClients.find((c) => c.id === selectedClientId) ?? fieldClients[0]
    if (!client) return
    const loc =
      capturedLoc ??
      (simulateMode
        ? { lat: 26.9124, lng: 75.7873, accuracyM: 25, label: `${client.areaCity} (Demo)` }
        : undefined)
    checkInFieldVisit({
      clientId: client.id,
      clientName: client.company,
      areaCity: client.areaCity,
      lat: loc?.lat,
      lng: loc?.lng,
      accuracyM: loc?.accuracyM,
      locationLabel: loc?.label ?? client.areaCity,
      simulated: simulateMode || !capturedLoc,
      photoSkipped: true,
    })
    setCapturedLoc(null)
    setLocStatus('')
  }

  const handleCheckOut = (visitId: string) => {
    checkOutFieldVisit(visitId, outcome, notes, followUpDate)
    setCheckoutId(null)
    setNotes('')
  }

  return (
    <div className="space-y-4">
      {/* Privacy Banner */}
      <div className="flex items-start gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-[12px] text-[#15803D]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>Shift-hours explicit check-ins only.</strong> Location is captured only when you
          tap Check In/Out — continuous background personal GPS tracking is disabled.
        </span>
      </div>

      {/* Check-In Box */}
      <div className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[13.5px] font-semibold text-[#0D0D0D]">Client Check-In</div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-[#404040]">
            <input
              type="checkbox"
              checked={simulateMode}
              onChange={(e) => setSimulateMode(e.target.checked)}
              className="h-4 w-4 accent-[#1A63DB]"
            />
            Simulate Demo Visit Check-In
          </label>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <select
            value={selectedClientId}
            onChange={(e) => setSelectedClientId(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
          >
            {fieldClients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.company} · {c.areaCity}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleCaptureLocation}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#E5E5E5] bg-white px-3 text-[12.5px] font-medium text-[#0D0D0D] hover:border-[#1A63DB]"
          >
            <MapPin className="h-4 w-4 text-[#1A63DB]" />
            Capture Location Now
          </button>
        </div>

        {locStatus && <div className="text-[11.5px] text-[#404040]">{locStatus}</div>}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-[#6E6E6E]">
            Site photo optional — Skip Photo enabled by default.
          </span>
          <button
            type="button"
            onClick={handleCheckIn}
            className="min-h-[48px] rounded-full bg-[#1A63DB] px-6 text-[13px] font-medium text-white"
          >
            Check In Now
          </button>
        </div>
      </div>

      {/* Active & Recent Visits */}
      <div className="space-y-2.5">
        {fieldVisits.map((v) => (
          <div key={v.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E6E6E]">
                  <span>{v.id}</span>
                  <span>·</span>
                  <span>{v.date}</span>
                  <span>·</span>
                  <span>{v.repName}</span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                      v.status === 'Checked In'
                        ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]'
                        : v.status === 'Completed'
                        ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'
                        : 'border-[#E5E5E5] bg-[#F9F9F8] text-[#404040]'
                    }`}
                  >
                    {v.status}
                  </span>
                </div>
                <div className="mt-1 text-[14px] font-semibold text-[#0D0D0D]">{v.clientName}</div>
                <div className="text-[12px] text-[#6E6E6E]">
                  {v.areaCity}
                  {v.checkInTime && ` · In: ${v.checkInTime}`}
                  {v.checkOutTime && ` · Out: ${v.checkOutTime}`}
                  {v.outcome && ` · Outcome: ${v.outcome}`}
                </div>
                {v.notes && <div className="mt-1 text-[12px] text-[#404040]">{v.notes}</div>}
              </div>

              {v.status === 'Checked In' && (
                <button
                  type="button"
                  onClick={() => setCheckoutId(checkoutId === v.id ? null : v.id)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full bg-[#15803D] px-4 text-[12px] font-medium text-white"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Check Out & Log Outcome
                </button>
              )}
            </div>

            {checkoutId === v.id && (
              <div className="mt-3 space-y-2 border-t border-[#F0F0F0] pt-3">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select
                    value={outcome}
                    onChange={(e) => setOutcome(e.target.value as VisitOutcome)}
                    className="min-h-[42px] rounded-xl border border-[#E5E5E5] px-3 text-base sm:text-sm"
                  >
                    {OUTCOMES.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="min-h-[42px] rounded-xl border border-[#E5E5E5] px-3 text-base sm:text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Visit notes & next steps..."
                  className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] px-3 text-base sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => handleCheckOut(v.id)}
                  className="min-h-[42px] rounded-full bg-[#171717] px-5 text-[12px] font-medium text-white"
                >
                  Save & Complete Visit
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
