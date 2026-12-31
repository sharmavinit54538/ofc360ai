import { ShieldCheck } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { BgvCheckItem } from '../../../types/hrms'
import AccessRestrictedCard from '../AccessRestrictedCard'

const STATUS_OPTIONS: BgvCheckItem['status'][] = [
  'Not Started',
  'In Progress',
  'Cleared',
  'Discrepancy',
  'Waived',
]

export default function BgvTab() {
  const { bgvChecks, onboardingJourneys, updateBgvStatus, role, setRole } = useHarchiq()

  if (role !== 'hr-admin' && role !== 'executive') {
    return (
      <AccessRestrictedCard
        feature="BGV & Verification Tracker"
        requiredRoles={['hr-admin', 'executive']}
        onSwitchRole={setRole}
      />
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] px-3.5 py-2.5 text-[12px] text-[#404040]">
        <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803D]" />
        Candidate consent timestamp is recorded before initiating any background verification check.
      </div>

      <div className="space-y-2.5">
        {bgvChecks.map((item) => {
          const journey = onboardingJourneys.find((j) => j.id === item.journeyId)
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13.5px] font-semibold text-[#0D0D0D]">
                    {journey?.name ?? item.journeyId}
                  </span>
                  <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[11px] font-medium text-[#404040]">
                    {item.checkType}
                  </span>
                </div>
                <div className="mt-1 text-[12px] text-[#6E6E6E]">{item.vendorNote}</div>
                <div className="mt-1 text-[11px] text-[#6E6E6E]">
                  Consent: {item.consentTimestamp ?? 'Pending'} · Updated: {item.updatedAt}
                </div>
              </div>

              <select
                value={item.status}
                onChange={(e) =>
                  updateBgvStatus(item.id, e.target.value as BgvCheckItem['status'])
                }
                disabled={role !== 'hr-admin'}
                className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] disabled:bg-[#F9F9F8] disabled:text-[#6E6E6E] sm:text-sm"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          )
        })}
      </div>
    </div>
  )
}
