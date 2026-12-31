import { AlertTriangle, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeRouteEstimateKm } from '../../../lib/fieldVisitEngine'

interface ClaimsFollowUpsTabProps {
  onRunPrompt?: (prompt: string) => void
}

export default function ClaimsFollowUpsTab({ onRunPrompt }: ClaimsFollowUpsTabProps) {
  const { currentUser, fieldVisits, travelPolicy, pushFieldMileageToPayroll } = useHarchiq()
  const completedToday = fieldVisits.filter(
    (v) => v.date === '2026-12-31' && v.status === 'Completed'
  )
  const estKm = computeRouteEstimateKm(completedToday)

  const [actualKm, setActualKm] = useState(String(Math.max(12, Math.round(estKm * 1.2))))
  const [rate, setRate] = useState(String(travelPolicy.mileageRateFourWheeler))
  const [pushedMsg, setPushedMsg] = useState<string | null>(null)

  const overdueFollowUps = fieldVisits.filter(
    (v) => v.nextFollowUpDate && v.nextFollowUpDate < '2026-12-31'
  )

  const handleClaim = () => {
    const km = Number(actualKm) || 0
    const r = Number(rate) || 0
    if (km <= 0 || completedToday.length === 0) return
    pushFieldMileageToPayroll(
      currentUser?.name ?? 'Current User',
      new Date().toISOString().slice(0, 10),
      km,
      r,
      completedToday.map((v) => v.id)
    )
    setPushedMsg(`Pushed ₹${Math.round(km * r).toLocaleString('en-IN')} conveyance claim to Payroll #12!`)
  }

  return (
    <div className="space-y-4">
      {/* Overdue Follow-Ups */}
      <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
        <div className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-[#92400E]">
          <AlertTriangle className="h-4 w-4 text-[#B45309]" />
          Overdue Follow-Ups ({overdueFollowUps.length})
        </div>
        {overdueFollowUps.length === 0 ? (
          <div className="text-[12px] text-[#92400E]">No overdue follow-ups!</div>
        ) : (
          <div className="space-y-2">
            {overdueFollowUps.map((v) => (
              <div
                key={v.id}
                className="rounded-xl border border-[#FDE68A] bg-white px-3 py-2 text-[12px]"
              >
                <strong>{v.clientName}</strong> · Due {v.nextFollowUpDate} · Rep: {v.repName}
                <div className="text-[#6E6E6E]">{v.notes}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Conveyance Claim */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="text-[13.5px] font-semibold text-[#0D0D0D]">
          Create Conveyance Claim (2026-12-31)
        </div>
        <p className="mt-0.5 text-[12px] text-[#6E6E6E]">
          {completedToday.length} completed stops today · Straight-line estimate: ~{estKm} km.
          Enter actual odometer km below.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            type="number"
            value={actualKm}
            onChange={(e) => setActualKm(e.target.value)}
            placeholder="Actual odometer km"
            className="min-h-[42px] rounded-xl border border-[#E5E5E5] px-3 text-base sm:text-sm"
          />
          <input
            type="number"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            placeholder="Rate ₹/km"
            className="min-h-[42px] rounded-xl border border-[#E5E5E5] px-3 text-base sm:text-sm"
          />
          <div className="flex min-h-[42px] items-center rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] px-3 text-[13px] font-semibold text-[#0D0D0D]">
            Claim: ₹{Math.round((Number(actualKm) || 0) * (Number(rate) || 0)).toLocaleString('en-IN')}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleClaim}
            className="inline-flex min-h-[42px] items-center gap-1 rounded-full bg-[#1A63DB] px-5 text-[12.5px] font-medium text-white"
          >
            Create Conveyance Claim
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          {pushedMsg && onRunPrompt && (
            <button
              type="button"
              onClick={() => onRunPrompt('reimbursement')}
              className="text-[12px] font-medium text-[#1A63DB]"
            >
              Open Payroll #12 →
            </button>
          )}
        </div>

        {pushedMsg && (
          <div className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#15803D]">
            <CheckCircle2 className="h-4 w-4" />
            {pushedMsg}
          </div>
        )}
      </div>
    </div>
  )
}
