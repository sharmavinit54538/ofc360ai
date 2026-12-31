import { ArrowUpRight, CalendarPlus, CheckCircle2, Circle, Clock } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { downloadOrientationIcs } from '../../../lib/onboardingEngine'
import type { OnboardingTask, OnboardingTeamGroup } from '../../../types/hrms'

const GROUPS: OnboardingTeamGroup[] = [
  'HR Ops',
  'IT & Access',
  'Assets',
  'Manager / Buddy',
  'New Joiner',
]

interface ChecklistTabProps {
  selectedJourneyId?: string
  onRunPrompt?: (prompt: string) => void
}

export default function ChecklistTab({ selectedJourneyId, onRunPrompt }: ChecklistTabProps) {
  const { onboardingJourneys, onboardingTasks, updateOnboardingTaskStatus } = useHarchiq()
  const [journeyId, setJourneyId] = useState(
    selectedJourneyId ?? onboardingJourneys[0]?.id ?? ''
  )

  const activeJourney =
    onboardingJourneys.find((j) => j.id === journeyId) ?? onboardingJourneys[0]
  const tasks = onboardingTasks.filter((t) => t.journeyId === activeJourney?.id)

  const nextStatus = (current: OnboardingTask['status']): OnboardingTask['status'] => {
    if (current === 'Pending') return 'In Progress'
    if (current === 'In Progress') return 'Done'
    return 'Pending'
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
        <select
          value={activeJourney?.id ?? ''}
          onChange={(e) => setJourneyId(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] sm:text-sm"
        >
          {onboardingJourneys.map((j) => (
            <option key={j.id} value={j.id}>
              {j.name} · {j.stage}
            </option>
          ))}
        </select>

        {activeJourney && (
          <button
            type="button"
            onClick={() => downloadOrientationIcs(activeJourney)}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-4 text-[12px] font-medium text-[#0D0D0D] transition-colors hover:border-[#171717] hover:bg-[#F9F9F8]"
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            Day-1 Orientation .ics
          </button>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E5E5] p-6 text-center text-[13px] text-[#6E6E6E]">
          No checklist tasks assigned to this journey yet.
        </div>
      ) : (
        <div className="space-y-3">
          {GROUPS.map((group) => {
            const groupTasks = tasks.filter((t) => t.group === group)
            if (groupTasks.length === 0) return null
            return (
              <div key={group} className="rounded-2xl border border-[#E5E5E5] bg-white p-3.5">
                <div className="mb-2 text-[12px] font-semibold text-[#0D0D0D]">{group}</div>
                <div className="divide-y divide-[#F0F0F0]">
                  {groupTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex flex-col justify-between gap-2 py-2.5 sm:flex-row sm:items-center"
                    >
                      <button
                        type="button"
                        onClick={() => updateOnboardingTaskStatus(task.id, nextStatus(task.status))}
                        className="flex min-h-[40px] items-start gap-2.5 text-left"
                      >
                        {task.status === 'Done' ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
                        ) : task.status === 'In Progress' ? (
                          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#9CA3AF]" />
                        )}
                        <div>
                          <div
                            className={`text-[13px] ${
                              task.status === 'Done'
                                ? 'text-[#6E6E6E] line-through'
                                : 'font-medium text-[#0D0D0D]'
                            }`}
                          >
                            {task.title}
                          </div>
                          <div className="text-[11px] text-[#6E6E6E]">
                            Day {task.dayOffset >= 0 ? `+${task.dayOffset}` : task.dayOffset} ·{' '}
                            {task.status} (click to cycle)
                          </div>
                        </div>
                      </button>

                      {task.linkedPrompt && onRunPrompt && (
                        <button
                          type="button"
                          onClick={() => onRunPrompt(task.linkedPrompt!)}
                          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 self-start rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-3 text-[11.5px] font-medium text-[#1A63DB] transition-colors hover:border-[#1A63DB] sm:self-center"
                        >
                          {task.linkedLabel ?? 'Open'}
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
