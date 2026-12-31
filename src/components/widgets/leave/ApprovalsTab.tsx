import { Check, X } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'

export default function ApprovalsTab() {
  const { leaveRequests, compOffClaims, updateLeaveStatus, updateCompOffStatus, getEmployeeById } = useHarchiq()

  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending')
  const pendingCompOffs = compOffClaims.filter((c) => c.status === 'Pending')

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-[13px] font-semibold text-[#0D0D0D]">
          Pending Leave Approvals ({pendingLeaves.length})
        </h4>
        {pendingLeaves.length > 1 && (
          <button
            type="button"
            onClick={() => pendingLeaves.forEach((l) => updateLeaveStatus(l.id, 'Approved'))}
            className="rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
          >
            Approve All
          </button>
        )}
      </div>

      {pendingLeaves.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E5E5E5] p-6 text-center text-[12px] text-[#6E6E6E]">
          All leave requests are reviewed.
        </div>
      ) : (
        <div className="space-y-2.5">
          {pendingLeaves.map((req) => {
            const emp = getEmployeeById(req.employeeId)
            return (
              <div key={req.id} className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[#E5E5E5] bg-white p-3.5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                    <strong className="text-[#0D0D0D]">{emp?.name ?? req.employeeId}</strong>
                    <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px]">{req.type}</span>
                    {req.days > 3 && (
                      <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">
                        HR Escalation (&gt;3d)
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-[#6E6E6E]">
                    {req.startDate} → {req.endDate} ({req.days}d) · {req.reason}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateLeaveStatus(req.id, 'Approved')}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#15803D] px-3 py-1 text-[11.5px] font-medium text-white"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateLeaveStatus(req.id, 'Rejected')}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#FEE2E2] px-3 py-1 text-[11.5px] text-[#DC2626]"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {pendingCompOffs.length > 0 && (
        <div className="space-y-2 border-t border-[#EDEDED] pt-3">
          <h4 className="text-[13px] font-semibold text-[#0D0D0D]">
            Comp-Off Claims ({pendingCompOffs.length})
          </h4>
          {pendingCompOffs.map((c) => {
            const emp = getEmployeeById(c.employeeId)
            return (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-white p-3 text-[12px]">
                <div>
                  <strong>{emp?.name ?? c.employeeId}</strong> · Worked {c.workedDate} · {c.reason}
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => updateCompOffStatus(c.id, 'Approved')} className="rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white">Approve</button>
                  <button type="button" onClick={() => updateCompOffStatus(c.id, 'Rejected')} className="rounded-full border border-[#FEE2E2] px-2.5 py-1 text-[11px] text-[#DC2626]">Reject</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
