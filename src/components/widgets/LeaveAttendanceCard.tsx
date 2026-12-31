import { Check, CheckCircle2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../data/harchiqStore'
import type { LeaveType } from '../../types/hrms'

export default function LeaveAttendanceCard() {
  const { role, currentUser, leaveRequests, getEmployeeById, applyLeave, updateLeaveStatus } =
    useHarchiq()

  const [type, setType] = useState<LeaveType>('Casual Leave')
  const [startDate, setStartDate] = useState('2027-01-08')
  const [endDate, setEndDate] = useState('2027-01-09')
  const [reason, setReason] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const canApprove = role === 'hr-admin' || role === 'manager'

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    applyLeave({
      employeeId: currentUser.id,
      type,
      startDate,
      endDate,
      reason: reason || 'Personal time off',
    })
    setReason('')
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 2600)
  }

  const visibleRequests = canApprove
    ? role === 'manager'
      ? leaveRequests.filter((r) => {
          const emp = getEmployeeById(r.employeeId)
          return emp?.managerId === currentUser.id || r.employeeId === currentUser.id
        })
      : leaveRequests
    : leaveRequests.filter((r) => r.employeeId === currentUser.id)

  const inputClass =
    'mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-[12px] text-[#0D0D0D] focus:border-[#171717] focus:outline-none'

  return (
    <div className="animate-harchiq-rise space-y-3">
      {/* Apply Leave Mini Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E5E5E5] bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[14px] font-semibold text-[#0D0D0D]">Apply Leave</h3>
            <p className="text-[11px] text-[#6E6E6E]">
              Balance: CL {currentUser.leaveBalance.cl} · SL {currentUser.leaveBalance.sl} · EL{' '}
              {currentUser.leaveBalance.el}
            </p>
          </div>
          {submitted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-medium text-[#15803D]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Submitted
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-[11px] font-medium text-[#525252]">Leave Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as LeaveType)}
              className={inputClass}
            >
              <option value="Casual Leave">Casual Leave</option>
              <option value="Sick Leave">Sick Leave</option>
              <option value="Earned Leave">Earned Leave</option>
              <option value="Work From Home">Work From Home</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#525252]">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#525252]">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <label className="block text-[11px] font-medium text-[#525252]">Reason</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Brief reason for time off..."
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-full bg-[#171717] px-4 py-2 text-[12px] font-medium text-white transition-opacity hover:opacity-90"
          >
            Submit Request
          </button>
        </div>
      </form>

      {/* Leave Queue */}
      <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="border-b border-[#EDEDED] px-4 py-3">
          <h4 className="text-[13px] font-semibold text-[#0D0D0D]">
            {canApprove ? 'Leave Approvals Queue' : 'My Leave Requests'}
          </h4>
        </div>

        <div className="divide-y divide-[#F4F4F4]">
          {visibleRequests.map((req) => {
            const emp = getEmployeeById(req.employeeId)
            return (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[12px]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-[#0D0D0D]">
                      {emp?.name ?? req.employeeId}
                    </span>
                    <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[11px] text-[#525252]">
                      {req.type}
                    </span>
                    <span className="tabular-nums text-[11px] text-[#6E6E6E]">
                      {req.startDate} → {req.endDate} ({req.days}d)
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#6E6E6E]">{req.reason}</p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      req.status === 'Approved'
                        ? 'bg-[#F0FDF4] text-[#15803D]'
                        : req.status === 'Rejected'
                        ? 'bg-[#FEF2F2] text-[#DC2626]'
                        : 'bg-[#FFFBEB] text-[#B45309]'
                    }`}
                  >
                    {req.status}
                  </span>

                  {canApprove && req.status === 'Pending' && (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateLeaveStatus(req.id, 'Approved')}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#15803D] transition-colors hover:border-[#15803D] hover:bg-[#F0FDF4]"
                        title="Approve leave"
                        aria-label={`Approve leave ${req.id}`}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateLeaveStatus(req.id, 'Rejected')}
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#DC2626] transition-colors hover:border-[#DC2626] hover:bg-[#FEF2F2]"
                        title="Reject leave"
                        aria-label={`Reject leave ${req.id}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
          {visibleRequests.length === 0 && (
            <div className="px-4 py-6 text-center text-[12px] text-[#6E6E6E]">
              No leave requests to display.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
