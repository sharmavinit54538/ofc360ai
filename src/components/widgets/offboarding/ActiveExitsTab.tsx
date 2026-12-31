import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeClearanceProgress, getDaysRemaining } from '../../../lib/offboardingEngine'

interface ActiveExitsTabProps {
  onManageExit: (exitCaseId: string) => void
}

export default function ActiveExitsTab({ onManageExit }: ActiveExitsTabProps) {
  const { role, currentUser, exitCases, clearanceTasks, getEmployeeById } = useHarchiq()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  const visibleCases = useMemo(() => {
    const q = search.trim().toLowerCase()
    return exitCases.filter((ec) => {
      if (ec.confidential && role !== 'hr-admin' && role !== 'executive') return false
      if (role === 'employee' && ec.employeeId !== currentUser.id) return false
      if (role === 'manager') {
        const emp = getEmployeeById(ec.employeeId)
        if (ec.employeeId !== currentUser.id && emp?.managerId !== currentUser.id) return false
      }
      if (statusFilter !== 'All' && ec.status !== statusFilter) return false
      if (q) {
        const emp = getEmployeeById(ec.employeeId)
        return (
          ec.id.toLowerCase().includes(q) ||
          (emp?.name ?? '').toLowerCase().includes(q) ||
          (emp?.department ?? '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [exitCases, role, currentUser.id, search, statusFilter, getEmployeeById])

  const activeCount = visibleCases.filter((c) => !['Exited / Alumni', 'Withdrawn'].includes(c.status)).length
  const dueThisWeek = visibleCases.filter((c) => {
    const d = getDaysRemaining(c.approvedLastWorkingDay ?? c.proposedLastWorkingDay)
    return d !== null && d >= 0 && d <= 7 && !['Exited / Alumni', 'Withdrawn'].includes(c.status)
  }).length
  const totalBlockers = visibleCases.reduce((s, c) => {
    if (['Exited / Alumni', 'Withdrawn'].includes(c.status)) return s
    return s + computeClearanceProgress(clearanceTasks.filter((t) => t.exitCaseId === c.id)).blockingCount
  }, 0)
  const readyForFnf = visibleCases.filter((c) => c.status === 'Ready for FnF').length

  return (
    <div className="space-y-4 p-4">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: 'Active Exits', val: activeCount },
          { label: 'LWD This Week', val: dueThisWeek },
          { label: 'Mandatory Blockers', val: totalBlockers },
          { label: 'Ready for FnF', val: readyForFnf },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5">
            <div className="text-[11px] text-[#6E6E6E]">{k.label}</div>
            <div className="mt-0.5 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">{k.val}</div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8E8E]" />
          <input
            type="text"
            placeholder="Search employee, dept, or exit ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#E5E5E5] py-1.5 pr-3 pl-8 text-base sm:text-[12px]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]"
        >
          <option value="All">All Statuses</option>
          <option value="Notice Period">Notice Period</option>
          <option value="Clearance Pending">Clearance Pending</option>
          <option value="Ready for FnF">Ready for FnF</option>
          <option value="Exited / Alumni">Exited / Alumni</option>
          <option value="Withdrawn">Withdrawn</option>
        </select>
      </div>

      <div className="space-y-2.5">
        {visibleCases.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E5E5] p-6 text-center text-[12px] text-[#6E6E6E]">
            No exit cases match your current filter or role scope.
          </div>
        ) : (
          visibleCases.map((ec) => {
            const emp = getEmployeeById(ec.employeeId)
            const tasks = clearanceTasks.filter((t) => t.exitCaseId === ec.id)
            const prog = computeClearanceProgress(tasks)
            const lwd = ec.approvedLastWorkingDay ?? ec.proposedLastWorkingDay
            const daysLeft = getDaysRemaining(lwd)

            return (
              <div key={ec.id} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-[#0D0D0D]">
                        {emp?.name ?? ec.employeeId}
                      </span>
                      <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] font-medium text-[#525252]">
                        {ec.initiationType}
                      </span>
                      {ec.confidential && (
                        <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-medium text-[#DC2626]">
                          Confidential
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          ec.status === 'Exited / Alumni'
                            ? 'bg-[#F0FDF4] text-[#15803D]'
                            : ec.status === 'Clearance Pending'
                            ? 'bg-[#FFFBEB] text-[#B45309]'
                            : 'bg-[#EFF6FF] text-[#1A63DB]'
                        }`}
                      >
                        {ec.status}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11.5px] text-[#6E6E6E]">
                      {emp?.designation ?? ''} · {emp?.department ?? ''} · LWD: {lwd}
                      {daysLeft !== null && ec.status !== 'Exited / Alumni' && (
                        <span className={daysLeft <= 7 ? 'ml-1.5 font-medium text-[#B45309]' : 'ml-1.5'}>
                          ({daysLeft === 0 ? 'Due Today' : daysLeft > 0 ? `${daysLeft}d left` : `${Math.abs(daysLeft)}d overdue`})
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onManageExit(ec.id)}
                    className="rounded-full bg-[#0D0D0D] px-3.5 py-1.5 text-[11.5px] font-medium text-white"
                  >
                    Manage Exit →
                  </button>
                </div>

                {/* Progress bar */}
                <div className="flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EDEDED]">
                    <div className="h-full rounded-full bg-[#1A63DB]" style={{ width: `${prog.pct}%` }} />
                  </div>
                  <span className="shrink-0 text-[11px] font-medium tabular-nums text-[#404040]">
                    {prog.completed}/{prog.total} done ({prog.pct}%)
                  </span>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
