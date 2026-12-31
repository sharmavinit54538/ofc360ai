import { CalendarDays, CalendarPlus, MapPin, Megaphone, Users } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import { generateEventIcs } from '../../../lib/canteenEngine'

interface EventsRsvpTabProps {
  onRunPrompt?: (prompt: string) => void
}

export default function EventsRsvpTab({ onRunPrompt }: EventsRsvpTabProps) {
  const { currentUser, role, officeEvents, eventRsvps, upsertEventRsvp } = useHarchiq()
  const empId = currentUser?.id ?? 'EMP-SELF'

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {officeEvents.map((ev) => {
        const goingList = eventRsvps.filter((r) => r.eventId === ev.id && r.response === 'Going')
        const seatsTaken = goingList.reduce((acc, r) => acc + (r.plusOne ? 2 : 1), 0)
        const myRsvp = eventRsvps.find((r) => r.eventId === ev.id && r.employeeId === empId)
        const isFull = seatsTaken >= ev.capacity

        return (
          <div
            key={ev.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[10.5px] font-medium text-[#404040]">
                  {ev.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[#6E6E6E]">
                  <Users className="h-3 w-3" />
                  {seatsTaken} / {ev.capacity}
                </span>
              </div>
              <h4 className="mt-2 text-[14.5px] font-semibold text-[#0D0D0D]">{ev.title}</h4>
              <p className="mt-1 text-[12px] text-[#6E6E6E]">{ev.description}</p>
              <div className="mt-2 space-y-1 text-[11.5px] text-[#404040]">
                <div className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-[#6E6E6E]" />
                  {ev.date} · {ev.time}
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#6E6E6E]" />
                  {ev.venue}
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-2 border-t border-[#F0F0F0] pt-3">
              <div className="flex flex-wrap gap-1.5">
                {(['Going', 'Maybe', 'Not Going'] as const).map((resp) => {
                  const targetResp = resp === 'Going' && isFull && myRsvp?.response !== 'Going' ? 'Waitlist' : resp
                  const active = myRsvp?.response === targetResp
                  return (
                    <button
                      key={resp}
                      type="button"
                      onClick={() => upsertEventRsvp(ev.id, targetResp, 'Veg', false)}
                      className={`min-h-[36px] rounded-full border px-3 text-[11.5px] font-medium ${
                        active
                          ? 'border-[#1A63DB] bg-[#1A63DB] text-white'
                          : 'border-[#E5E5E5] bg-white text-[#404040]'
                      }`}
                    >
                      {targetResp}
                    </button>
                  )
                })}
                <button
                  type="button"
                  onClick={() => generateEventIcs(ev)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#E5E5E5] px-3 text-[11.5px] font-medium text-[#0D0D0D]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  .ics
                </button>
              </div>

              {role === 'hr-admin' && onRunPrompt && (
                <button
                  type="button"
                  onClick={() => onRunPrompt('post announcement')}
                  className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#1A63DB]"
                >
                  <Megaphone className="h-3 w-3" />
                  Draft Event Announcement →
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
