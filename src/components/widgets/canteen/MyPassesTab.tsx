import { QrCode } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import { buildPassCodeMatrix } from '../../../lib/canteenEngine'

function PassMatrixSvg({ seed }: { seed: string }) {
  const matrix = buildPassCodeMatrix(seed, 7)
  return (
    <svg width="56" height="56" viewBox="0 0 7 7" className="shrink-0 rounded border border-[#E5E5E5] bg-white p-1">
      {matrix.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0D0D0D" /> : null
        )
      )}
    </svg>
  )
}

export default function MyPassesTab() {
  const { mealOptIns, eventRsvps, officeEvents } = useHarchiq()
  const activeTokens = mealOptIns.filter((m) => m.status !== 'Opted Out')
  const goingRsvps = eventRsvps.filter((r) => r.response === 'Going' || r.response === 'Waitlist')

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3.5 py-2.5 text-[12px] text-[#404040]">
        Digital verification emblems are deterministic demo tokens. Live QR gate scanning connects
        to a hosted endpoint in production.
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {activeTokens.map((tok) => (
          <div
            key={tok.id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-4"
          >
            <div>
              <div className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6E6E6E]">
                <QrCode className="h-3.5 w-3.5" />
                Meal Token · {tok.id}
              </div>
              <div className="mt-1 text-[14px] font-semibold text-[#0D0D0D]">
                {tok.employeeName}
              </div>
              <div className="text-[12px] text-[#6E6E6E]">
                {tok.date} · {tok.dietaryPref}
                {tok.guestMeal ? ' (+1 Guest)' : ''}
              </div>
              <span
                className={`mt-1.5 inline-block rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                  tok.status === 'Redeemed'
                    ? 'border-[#E5E5E5] bg-[#F4F4F4] text-[#6E6E6E]'
                    : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'
                }`}
              >
                {tok.status}
              </span>
            </div>
            <PassMatrixSvg seed={tok.id} />
          </div>
        ))}

        {goingRsvps.map((rsvp) => {
          const ev = officeEvents.find((e) => e.id === rsvp.eventId)
          return (
            <div
              key={`${rsvp.eventId}-${rsvp.employeeId}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4"
            >
              <div>
                <div className="text-[11px] font-medium text-[#1D4ED8]">
                  Event Entry Pass · {rsvp.eventId}
                </div>
                <div className="mt-1 text-[14px] font-semibold text-[#0D0D0D]">
                  {ev?.title ?? rsvp.eventId}
                </div>
                <div className="text-[12px] text-[#404040]">
                  {rsvp.employeeName} · {ev?.date} · {rsvp.response}
                </div>
              </div>
              <PassMatrixSvg seed={`${rsvp.eventId}-${rsvp.employeeId}`} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
