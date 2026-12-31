import { AlertTriangle, X } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { calculateLeaveDays, checkOverlapConflicts } from '../../../lib/leaveEngine'
import type { LeaveType } from '../../../types/hrms'

export default function MyLeaveTab() {
  const {
    currentUser,
    employees,
    leaveRequests,
    holidays,
    leavePolicies,
    applyLeave,
    withdrawLeaveRequest,
  } = useHarchiq()

  const [type, setType] = useState<LeaveType>('Casual Leave')
  const [startDate, setStartDate] = useState('2027-01-08')
  const [endDate, setEndDate] = useState('2027-01-11')
  const [halfDaySlot, setHalfDaySlot] = useState<'Full Day' | 'First Half' | 'Second Half'>('Full Day')
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const matchingPolicy = leavePolicies.find(
    (p) =>
      (type === 'Casual Leave' && p.code === 'CL') ||
      (type === 'Sick Leave' && p.code === 'SL') ||
      (type === 'Earned Leave' && p.code === 'EL')
  )

  const dayCalc = useMemo(
    () =>
      calculateLeaveDays(
        startDate,
        halfDaySlot !== 'Full Day' ? startDate : endDate,
        halfDaySlot,
        holidays,
        currentUser.location,
        Boolean(matchingPolicy?.sandwichRuleEnabled)
      ),
    [startDate, endDate, halfDaySlot, holidays, currentUser.location, matchingPolicy?.sandwichRuleEnabled]
  )

  const overlap = useMemo(
    () =>
      checkOverlapConflicts(
        employees,
        leaveRequests,
        currentUser,
        startDate,
        halfDaySlot !== 'Full Day' ? startDate : endDate
      ),
    [employees, leaveRequests, currentUser, startDate, endDate, halfDaySlot]
  )

  const myRequests = useMemo(
    () => leaveRequests.filter((l) => l.employeeId === currentUser.id),
    [leaveRequests, currentUser.id]
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!reason.trim() || dayCalc.totalDeductible <= 0) return
    applyLeave({
      employeeId: currentUser.id,
      type,
      startDate,
      endDate: halfDaySlot !== 'Full Day' ? startDate : endDate,
      reason: reason.trim(),
    })
    setReason('')
    setNotice(`Submitted ${dayCalc.totalDeductible} day(s) ${type} request.`)
    setTimeout(() => setNotice(null), 2600)
  }

  return (
    <div className="space-y-4 p-4">
      {/* Balance Cards */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'Casual (CL)', val: currentUser.leaveBalance.cl },
          { label: 'Sick (SL)', val: currentUser.leaveBalance.sl },
          { label: 'Earned (EL)', val: currentUser.leaveBalance.el },
          { label: 'Comp-Off', val: 1 },
          { label: 'Optional', val: 2 },
        ].map((b) => (
          <div key={b.label} className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5">
            <div className="text-[10.5px] text-[#6E6E6E]">{b.label}</div>
            <div className="mt-0.5 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">{b.val}</div>
          </div>
        ))}
      </div>

      {notice && (
        <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
          {notice}
        </div>
      )}

      {/* Apply Leave Form */}
      <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
        <div className="text-[13px] font-semibold text-[#0D0D0D]">Apply Leave</div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <select value={type} onChange={(e) => setType(e.target.value as LeaveType)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
            <option value="Casual Leave">Casual Leave</option>
            <option value="Sick Leave">Sick Leave</option>
            <option value="Earned Leave">Earned Leave</option>
            <option value="Work From Home">Work From Home</option>
          </select>
          <select value={halfDaySlot} onChange={(e) => setHalfDaySlot(e.target.value as typeof halfDaySlot)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
            <option value="Full Day">Full Day</option>
            <option value="First Half">First Half (0.5d)</option>
            <option value="Second Half">Second Half (0.5d)</option>
          </select>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]" />
          <input
            type="date"
            disabled={halfDaySlot !== 'Full Day'}
            value={halfDaySlot !== 'Full Day' ? startDate : endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px] disabled:opacity-60"
          />
        </div>

        <input
          required
          type="text"
          placeholder="Short reason for leave..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
          <div className="flex flex-wrap items-center gap-2 text-[#525252]">
            <span>
              Deductible: <strong className="tabular-nums text-[#0D0D0D]">{dayCalc.totalDeductible} day(s)</strong>
              {dayCalc.weekendDays > 0 && ` · ${dayCalc.weekendDays} weekend`}
              {dayCalc.holidayDays > 0 && ` · ${dayCalc.holidayDays} holiday`}
              {dayCalc.sandwichDays > 0 && ` · +${dayCalc.sandwichDays} sandwich`}
            </span>
          </div>
          <button type="submit" className="min-h-[40px] rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white">
            Submit Request
          </button>
        </div>

        {overlap.isHighOverlap && (
          <div className="flex items-center gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11.5px] text-[#B45309]">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            Overlap warning: {overlap.overlappingCount}/{overlap.deptSize} ({overlap.pct}%) of {currentUser.department} is already off during these dates.
          </div>
        )}
      </form>

      {/* Personal Request History */}
      <div className="space-y-2">
        <div className="text-[12.5px] font-semibold text-[#0D0D0D]">My Requests ({myRequests.length})</div>
        {myRequests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E5E5] p-5 text-center text-[12px] text-[#6E6E6E]">
            No leave requests submitted yet.
          </div>
        ) : (
          myRequests.map((req) => (
            <div key={req.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-[12px]">
              <div>
                <div className="font-medium text-[#0D0D0D]">
                  {req.type} · {req.days} day(s)
                </div>
                <div className="text-[11px] text-[#6E6E6E]">
                  {req.startDate} → {req.endDate} · {req.reason}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                    req.status === 'Approved'
                      ? 'bg-[#F0FDF4] text-[#15803D]'
                      : req.status === 'Rejected'
                      ? 'bg-[#FEF2F2] text-[#DC2626]'
                      : 'bg-[#FFFBEB] text-[#B45309]'
                  }`}
                >
                  {req.status}
                </span>
                {req.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => withdrawLeaveRequest(req.id)}
                    className="inline-flex items-center gap-0.5 rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[10.5px] text-[#6E6E6E] hover:bg-[#F4F4F4]"
                  >
                    <X className="h-3 w-3" /> Withdraw
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
