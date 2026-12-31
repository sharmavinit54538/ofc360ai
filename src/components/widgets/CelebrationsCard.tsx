import { Cake, Megaphone, Send, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../data/harchiqStore'
import { getUpcomingCelebrations } from '../../lib/greetingEngine'

interface CelebrationsCardProps {
  onRunPrompt: (prompt: string) => void
}

export default function CelebrationsCard({ onRunPrompt }: CelebrationsCardProps) {
  const { role, currentUser, employees, postKudos } = useHarchiq()
  const [sentIds, setSentIds] = useState<string[]>([])

  const upcoming = useMemo(() => getUpcomingCelebrations(employees, 45), [employees])

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEDED] px-4 py-3.5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#1A63DB]" />
          <div>
            <h3 className="text-[14px] font-semibold text-[#0D0D0D]">Team Celebrations</h3>
            <p className="text-[11px] text-[#6E6E6E]">
              Birthdays (month & day only) and work anniversaries in the next 45 days
            </p>
          </div>
        </div>
        {role === 'hr-admin' && (
          <button
            type="button"
            onClick={() => onRunPrompt('Announcements')}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1 text-[11px] font-medium"
          >
            <Megaphone className="h-3 w-3" /> Draft Notice
          </button>
        )}
      </div>

      <div className="space-y-2.5 p-4">
        {upcoming.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E5E5] p-6 text-center text-[12px] text-[#6E6E6E]">
            No birthdays or work anniversaries in the next 45 days. Add a team member’s MM-DD date to celebrate here.
          </div>
        ) : (
          upcoming.map((item) => {
            const key = `${item.employee.id}-${item.kind}`
            const wished = sentIds.includes(key)
            return (
              <div
                key={key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1A63DB] ring-1 ring-[#E5E5E5]">
                    {item.kind === 'Birthday' ? <Cake className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                  </div>
                  <div>
                    <div className="text-[12.5px] font-semibold text-[#0D0D0D]">
                      {item.employee.name}
                    </div>
                    <div className="text-[11px] text-[#6E6E6E]">
                      {item.kind === 'Work Anniversary'
                        ? `${item.years}-year work anniversary`
                        : 'Birthday'}{' '}
                      · {item.dateLabel} ({item.daysAway === 0 ? 'Today' : `in ${item.daysAway}d`})
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={wished}
                  onClick={() => {
                    postKudos({
                      fromEmployeeId: currentUser.id,
                      toEmployeeId: item.employee.id,
                      valueTag: 'Teamwork',
                      message:
                        item.kind === 'Birthday'
                          ? `Happy birthday, ${item.employee.name.split(' ')[0]}! Wishing you a great year ahead.`
                          : `Congratulations on your ${item.years}-year work anniversary at Harchiq!`,
                    })
                    setSentIds((prev) => [...prev, key])
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white disabled:bg-[#F0FDF4] disabled:text-[#15803D]"
                >
                  <Send className="h-3 w-3" /> {wished ? 'Wish Sent' : 'Send Kudos'}
                </button>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
