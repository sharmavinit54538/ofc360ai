import { Check, RotateCcw } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeTimesheetTotals } from '../../../lib/shiftEngine'

export default function ShiftApprovalsTab() {
  const { weeklyTimesheets, updateTimesheetStatus, getEmployeeById } = useHarchiq()

  return (
    <div className="space-y-3 p-4">
      <h4 className="text-[13px] font-semibold text-[#0D0D0D]">
        Weekly Timesheets Queue ({weeklyTimesheets.length})
      </h4>
      {weeklyTimesheets.map((ts) => {
        const totals = computeTimesheetTotals(ts)
        const emp = getEmployeeById(ts.employeeId)
        return (
          <div key={ts.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E5E5] bg-white p-4 text-[12px]">
            <div>
              <div className="font-semibold text-[#0D0D0D]">
                {emp?.name ?? ts.employeeId} · Week of {ts.weekStart}
              </div>
              <div className="mt-0.5 text-[11px] text-[#6E6E6E]">
                Total: <strong>{totals.total}h</strong> · Billable: {totals.billable}h · Non-Billable: {totals.nonBillable}h
                {totals.overtimeHours > 0 && (
                  <span className="ml-1.5 font-medium text-[#B45309]">(+{totals.overtimeHours}h OT)</span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${ts.status === 'Approved' ? 'bg-[#F0FDF4] text-[#15803D]' : ts.status === 'Submitted' ? 'bg-[#FFFBEB] text-[#B45309]' : 'bg-[#F4F4F4] text-[#525252]'}`}>
                {ts.status}
              </span>
              {ts.status === 'Submitted' && (
                <>
                  <button type="button" onClick={() => updateTimesheetStatus(ts.id, 'Approved')} className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-3 py-1 text-[11px] font-medium text-white">
                    <Check className="h-3 w-3" /> Approve
                  </button>
                  <button type="button" onClick={() => updateTimesheetStatus(ts.id, 'Returned', 'Please clarify hours.')} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px]">
                    <RotateCcw className="h-3 w-3" /> Return
                  </button>
                </>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
