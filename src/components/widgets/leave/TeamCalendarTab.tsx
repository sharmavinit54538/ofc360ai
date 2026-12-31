import { useHarchiq } from '../../../data/harchiqStore'

export default function TeamCalendarTab() {
  const { leaveRequests, holidays, blackoutPeriods, getEmployeeById } = useHarchiq()

  const activeLeaves = leaveRequests.filter((l) => l.status !== 'Rejected')

  return (
    <div className="space-y-4 p-4">
      {/* Upcoming Holidays */}
      <div className="space-y-2">
        <h4 className="text-[12.5px] font-semibold text-[#0D0D0D]">Upcoming 2027 Holidays</h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {holidays.slice(0, 6).map((h) => (
            <div key={h.id} className="flex items-center justify-between rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3 py-2 text-[11.5px]">
              <div>
                <div className="font-medium text-[#0D0D0D]">{h.name}</div>
                <div className="text-[10.5px] text-[#6E6E6E]">{h.branch}{h.restricted ? ' · Optional' : ''}</div>
              </div>
              <span className="font-mono text-[10.5px] text-[#525252]">{h.date}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Blackout Periods */}
      {blackoutPeriods.length > 0 && (
        <div className="space-y-1.5">
          <h4 className="text-[12.5px] font-semibold text-[#0D0D0D]">Blackout Dates</h4>
          {blackoutPeriods.map((b) => (
            <div key={b.id} className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-[11.5px] text-[#B45309]">
              <strong>{b.label}</strong> · {b.startDate} → {b.endDate} ({b.department})
            </div>
          ))}
        </div>
      )}

      {/* Privacy-Safe Out-of-Office List (no medical reasons shown to peers) */}
      <div className="space-y-2">
        <h4 className="text-[12.5px] font-semibold text-[#0D0D0D]">Team Out of Office</h4>
        <div className="space-y-2">
          {activeLeaves.map((l) => {
            const emp = getEmployeeById(l.employeeId)
            return (
              <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-[12px]">
                <div>
                  <span className="font-semibold text-[#0D0D0D]">{emp?.name ?? l.employeeId}</span>
                  <span className="ml-2 text-[11px] text-[#6E6E6E]">{emp?.department}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span className="tabular-nums text-[#525252]">{l.startDate} → {l.endDate}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${l.status === 'Approved' ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-[#FFFBEB] text-[#B45309]'}`}>
                    {l.status === 'Approved' ? 'OOO' : 'Pending'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
