import { ArrowRight, CalendarDays, ShieldCheck, User } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeJourneyProgress } from '../../../lib/onboardingEngine'
import type { OnboardingStage } from '../../../types/hrms'

const STAGE_STYLE: Record<OnboardingStage, string> = {
  'Pre-Boarding': 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
  'Day 1': 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  'First 30 Days': 'border-[#E5E5E5] bg-[#F9F9F8] text-[#404040]',
  '60/90-Day Review': 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
}

const BGV_STYLE: Record<string, string> = {
  'Not Started': 'text-[#6E6E6E]',
  'In Progress': 'text-[#B45309]',
  Cleared: 'text-[#15803D]',
  Discrepancy: 'text-[#B91C1C]',
}

interface ActiveJourneysTabProps {
  onSelectJourney: (journeyId: string) => void
}

export default function ActiveJourneysTab({ onSelectJourney }: ActiveJourneysTabProps) {
  const { onboardingJourneys, onboardingTasks, role, currentUser } = useHarchiq()

  const visibleJourneys =
    role === 'employee'
      ? onboardingJourneys.filter(
          (j) =>
            j.employeeId === currentUser?.id ||
            j.name.toLowerCase() === (currentUser?.name ?? '').toLowerCase()
        )
      : onboardingJourneys

  const formatCountdown = (joiningDate: string) => {
    const today = new Date('2026-12-31T00:00:00')
    const join = new Date(`${joiningDate}T00:00:00`)
    const diffDays = Math.round((join.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    if (diffDays > 0) return `T-${diffDays} days`
    if (diffDays === 0) return 'Day 1 today'
    return `Day ${Math.abs(diffDays) + 1}`
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] font-medium text-[#6E6E6E]">Active Journeys</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">
            {visibleJourneys.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] font-medium text-[#6E6E6E]">Pre-Boarding</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">
            {visibleJourneys.filter((j) => j.stage === 'Pre-Boarding').length}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] font-medium text-[#6E6E6E]">BGV Cleared</div>
          <div className="mt-1 text-[20px] font-semibold text-[#15803D]">
            {visibleJourneys.filter((j) => j.bgvStatus === 'Cleared').length}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] font-medium text-[#6E6E6E]">Pending Tasks</div>
          <div className="mt-1 text-[20px] font-semibold text-[#B45309]">
            {onboardingTasks.filter((t) => t.status !== 'Done').length}
          </div>
        </div>
      </div>

      {visibleJourneys.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E5E5] bg-[#FAFAFA] p-6 text-center text-[13px] text-[#6E6E6E]">
          No active onboarding journey assigned to your account right now.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleJourneys.map((journey) => {
            const jTasks = onboardingTasks.filter((t) => t.journeyId === journey.id)
            const progress = computeJourneyProgress(jTasks)
            const blocking = jTasks.filter((t) => t.status !== 'Done')

            return (
              <div
                key={journey.id}
                className="rounded-2xl border border-[#E5E5E5] bg-white p-4 transition-colors hover:border-[#D4D4D4]"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-semibold text-[#0D0D0D]">
                        {journey.name}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STAGE_STYLE[journey.stage]}`}
                      >
                        {journey.stage}
                      </span>
                      <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2 py-0.5 text-[11px] font-medium text-[#404040]">
                        {formatCountdown(journey.joiningDate)}
                      </span>
                    </div>
                    <div className="mt-1 text-[12.5px] text-[#6E6E6E]">
                      {journey.designation} · {journey.department} · {journey.branch}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-[#6E6E6E]">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-3.5 w-3.5" />
                        Joining {journey.joiningDate}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="h-3.5 w-3.5" />
                        Buddy: {journey.buddyName}
                      </span>
                      <span className={`inline-flex items-center gap-1 font-medium ${BGV_STYLE[journey.bgvStatus]}`}>
                        <ShieldCheck className="h-3.5 w-3.5" />
                        BGV: {journey.bgvStatus}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectJourney(journey.id)}
                    className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-4 py-1.5 text-[12px] font-medium text-[#0D0D0D] transition-colors hover:border-[#171717] hover:bg-[#F9F9F8]"
                  >
                    Manage
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <span className="text-[#6E6E6E]">
                      Checklist progress ({progress.done}/{progress.total} done)
                    </span>
                    <span className="font-medium text-[#0D0D0D]">{progress.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDEDED]">
                    <div
                      className="h-full rounded-full bg-[#1A63DB] transition-all"
                      style={{ width: `${progress.pct}%` }}
                    />
                  </div>
                </div>

                {blocking.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {blocking.slice(0, 3).map((b) => (
                      <span
                        key={b.id}
                        className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-2 py-0.5 text-[10.5px] font-medium text-[#92400E]"
                      >
                        {b.group}: {b.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
