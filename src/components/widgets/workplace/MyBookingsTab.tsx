import { CalendarPlus, CheckCircle2, XCircle } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import { generateBookingIcs } from '../../../lib/bookingEngine'

export default function MyBookingsTab() {
  const {
    currentUser,
    role,
    spaceBookings,
    checkInSpaceBooking,
    cancelSpaceBooking,
  } = useHarchiq()

  const myBookings =
    role === 'hr-admin' || role === 'executive'
      ? spaceBookings
      : spaceBookings.filter(
          (b) => b.employeeId === currentUser?.id || b.employeeName === currentUser?.name
        )

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3.5 py-2.5 text-[12px] text-[#404040]">
        Soft release rule: <strong>Check in within 15 min of start</strong> to confirm your room,
        desk, or parking slot.
      </div>

      {myBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E5E5] p-6 text-center text-[13px] text-[#6E6E6E]">
          No bookings found yet. Reserve a room, desk, or parking slot under Book Space.
        </div>
      ) : (
        <div className="space-y-2.5">
          {myBookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E6E6E]">
                  <span>{b.id}</span>
                  <span>·</span>
                  <span>{b.spaceType}</span>
                  <span>·</span>
                  <span>{b.branch}</span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                      b.status === 'Checked In'
                        ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'
                        : b.status === 'Cancelled'
                        ? 'border-[#E5E5E5] bg-[#F4F4F4] text-[#6E6E6E]'
                        : 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]'
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
                <div className="mt-1 text-[14px] font-semibold text-[#0D0D0D]">
                  {b.resourceName} — {b.purpose}
                </div>
                <div className="mt-0.5 text-[12px] text-[#6E6E6E]">
                  {b.date} · {b.startTime} – {b.endTime} · {b.employeeName}
                  {b.linkedVisitorRef && ` · Visitor: ${b.linkedVisitorRef}`}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {b.status === 'Confirmed' && (
                  <button
                    type="button"
                    onClick={() => checkInSpaceBooking(b.id)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#15803D] px-3.5 text-[12px] font-medium text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Check In
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => generateBookingIcs(b)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 text-[12px] font-medium text-[#0D0D0D]"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  .ics
                </button>
                {b.status !== 'Cancelled' && (
                  <button
                    type="button"
                    onClick={() => cancelSpaceBooking(b.id)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#FECACA] bg-[#FEF2F2] px-3 text-[12px] font-medium text-[#B91C1C]"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
