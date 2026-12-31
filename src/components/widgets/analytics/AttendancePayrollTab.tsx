import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useHarchiq } from '../../../data/harchiqStore'
import {
  computeMonthlyTrend,
  filterSnapshots,
  formatINRCompactShort,
  type AnalyticsFilters,
} from '../../../lib/analyticsEngine'

const STATUS_COLORS = ['#1A63DB', '#F59E0B', '#CBD5E1']
const MODE_COLORS = ['#171717', '#1A63DB', '#6E6E6E', '#F59E0B']

function EmptyChartBox({ message }: { message: string }) {
  return (
    <div className="flex h-[200px] w-full flex-col items-center justify-center border-t border-dashed border-[#EDEDED] px-4 text-center">
      <p className="text-[12.5px] text-[#6E6E6E]">{message}</p>
    </div>
  )
}

export default function AttendancePayrollTab({
  filters,
  onRunPrompt,
}: {
  filters: AnalyticsFilters
  onRunPrompt: (prompt: string) => void
}) {
  const { role, employees, attendancePunches, leaveRequests, monthlySnapshots, payrollInputs } =
    useHarchiq()
  const canViewPayroll = role === 'hr-admin' || role === 'executive'
  const [subView, setSubView] = useState<'attendance' | 'payroll'>('attendance')

  const scopedEmployees = useMemo(() => {
    return employees.filter((e) => {
      if (filters.branch !== 'All' && e.location !== filters.branch) return false
      if (filters.department !== 'All' && e.department !== filters.department) return false
      return true
    })
  }, [employees, filters])

  const filtered = useMemo(
    () => filterSnapshots(monthlySnapshots, filters),
    [monthlySnapshots, filters]
  )
  const trend = useMemo(() => computeMonthlyTrend(filtered), [filtered])
  const latest = trend[trend.length - 1]
  const pendingPayrollAmt = payrollInputs
    .filter((p) => p.status === 'Pending')
    .reduce((s, p) => s + p.amount, 0)

  const todayIso = new Date().toISOString().slice(0, 10)

  const liveStats = useMemo(() => {
    const total = scopedEmployees.length
    const scopedIds = new Set(scopedEmployees.map((e) => e.id))
    const todayCheckIns = new Set(
      attendancePunches
        .filter((p) => p.type === 'check-in' && p.isoTime.slice(0, 10) === todayIso && scopedIds.has(p.employeeId))
        .map((p) => p.employeeId)
    )
    const activeLeaveIds = new Set(
      leaveRequests
        .filter(
          (l) =>
            l.status === 'Approved' &&
            l.startDate <= todayIso &&
            l.endDate >= todayIso &&
            scopedIds.has(l.employeeId)
        )
        .map((l) => l.employeeId)
    )

    let present = 0
    let onLeave = 0
    for (const emp of scopedEmployees) {
      if (emp.checkedInToday || todayCheckIns.has(emp.id)) {
        present += 1
      } else if (emp.status === 'On Leave' || activeLeaveIds.has(emp.id)) {
        onLeave += 1
      }
    }
    const notCheckedIn = Math.max(0, total - present - onLeave)
    const avgAttendancePct =
      latest?.avgAttendancePct ??
      (total > 0
        ? Number(
            (
              scopedEmployees.reduce((sum, e) => sum + (Number.isFinite(e.attendanceRate) ? e.attendanceRate : 0), 0) /
              total
            ).toFixed(1)
          )
        : 0)

    return { total, present, onLeave, notCheckedIn, avgAttendancePct }
  }, [scopedEmployees, attendancePunches, leaveRequests, todayIso, latest])

  const statusBreakdown = useMemo(() => {
    if (liveStats.total === 0) return []
    return [
      { name: 'Present', value: liveStats.present },
      { name: 'On Leave', value: liveStats.onLeave },
      { name: 'Not Checked In', value: liveStats.notCheckedIn },
    ].filter((item) => item.value > 0)
  }, [liveStats])

  const deptBreakdown = useMemo(() => {
    if (trend.length > 0 && latest) {
      const latestRows = filtered.filter((r) => r.month === latest.fullMonth)
      return latestRows.map((r) => ({
        name: r.department.split(' ')[0],
        att: r.avgAttendancePct,
        payrollLakhs: Number((r.grossPayrollINR / 100000).toFixed(2)),
      }))
    }
    const byDept = new Map<string, { sum: number; count: number; payroll: number }>()
    for (const emp of scopedEmployees) {
      const cur = byDept.get(emp.department) ?? { sum: 0, count: 0, payroll: 0 }
      cur.sum += Number.isFinite(emp.attendanceRate) ? emp.attendanceRate : 0
      cur.count += 1
      cur.payroll += emp.annualCtc / 12
      byDept.set(emp.department, cur)
    }
    return Array.from(byDept.entries()).map(([dept, stats]) => ({
      name: dept.split(' ')[0],
      att: stats.count > 0 ? Number((stats.sum / stats.count).toFixed(1)) : 0,
      payrollLakhs: Number((stats.payroll / 100000).toFixed(2)),
    }))
  }, [trend.length, latest, filtered, scopedEmployees])

  const locationOrModeData = useMemo(() => {
    const scopedIds = new Set(scopedEmployees.map((e) => e.id))
    const checkIns = attendancePunches.filter((p) => p.type === 'check-in' && scopedIds.has(p.employeeId))
    if (checkIns.length > 0) {
      const buckets = {
        'On-Site': 0,
        Remote: 0,
        Outside: 0,
        'Low GPS': 0,
      }
      for (const p of checkIns) {
        if (p.locationStatus === 'inside') buckets['On-Site'] += 1
        else if (p.locationStatus === 'remote') buckets.Remote += 1
        else if (p.locationStatus === 'outside') buckets.Outside += 1
        else if (p.locationStatus === 'low-accuracy') buckets['Low GPS'] += 1
      }
      return {
        title: 'Check-In Location Split',
        rows: Object.entries(buckets)
          .map(([name, count]) => ({ name, count }))
          .filter((r) => r.count > 0),
      }
    }
    const modes: Record<string, number> = {}
    for (const emp of scopedEmployees) {
      modes[emp.workMode] = (modes[emp.workMode] ?? 0) + 1
    }
    return {
      title: 'Work Mode Distribution',
      rows: Object.entries(modes).map(([name, count]) => ({ name, count })),
    }
  }, [scopedEmployees, attendancePunches])

  const hasMonthlyTrend = trend.length > 0
  const hasPayrollData = trend.length > 0 || deptBreakdown.some((d) => d.payrollLakhs > 0)

  return (
    <div className="space-y-6">
      {/* Flat ChatGPT-style KPI Row */}
      <div className="grid grid-cols-2 gap-4 border-b border-[#EDEDED] pb-4 lg:grid-cols-4">
        <div>
          <div className="text-[12px] text-[#6E6E6E]">Present Today</div>
          <div className="mt-1 text-[22px] font-medium tabular-nums tracking-tight text-[#0D0D0D]">
            {liveStats.present}
            <span className="ml-1 text-[13px] font-normal text-[#6E6E6E]">/ {liveStats.total}</span>
          </div>
        </div>
        <div>
          <div className="text-[12px] text-[#6E6E6E]">Avg Attendance</div>
          <div className="mt-1 text-[22px] font-medium tabular-nums tracking-tight text-[#0D0D0D]">
            {liveStats.avgAttendancePct}%
          </div>
        </div>
        <div>
          <div className="text-[12px] text-[#6E6E6E]">
            {canViewPayroll ? 'On Leave Today' : 'On-Time Rate'}
          </div>
          <div className="mt-1 text-[22px] font-medium tabular-nums tracking-tight text-[#0D0D0D]">
            {canViewPayroll ? liveStats.onLeave : `${latest?.onTimePct ?? 0}%`}
          </div>
        </div>
        <div>
          <div className="text-[12px] text-[#6E6E6E]">
            {canViewPayroll ? 'Not Checked In' : 'Overtime Hours'}
          </div>
          <div className="mt-1 text-[22px] font-medium tabular-nums tracking-tight text-[#0D0D0D]">
            {canViewPayroll ? liveStats.notCheckedIn : `${latest?.overtimeHours ?? 0}h`}
          </div>
        </div>
      </div>

      {/* Sub-Toggle */}
      {canViewPayroll && (
        <div className="inline-flex items-center gap-4 border-b border-[#F0F0F0] text-[12.5px]">
          <button
            type="button"
            onClick={() => setSubView('attendance')}
            className={`pb-2 transition-colors ${
              subView === 'attendance'
                ? 'border-b-[1.5px] border-[#0D0D0D] font-medium text-[#0D0D0D]'
                : 'text-[#6E6E6E] hover:text-[#0D0D0D]'
            }`}
          >
            Attendance
          </button>
          <button
            type="button"
            onClick={() => setSubView('payroll')}
            className={`pb-2 transition-colors ${
              subView === 'payroll'
                ? 'border-b-[1.5px] border-[#0D0D0D] font-medium text-[#0D0D0D]'
                : 'text-[#6E6E6E] hover:text-[#0D0D0D]'
            }`}
          >
            Payroll
          </button>
        </div>
      )}

      {subView === 'attendance' || !canViewPayroll ? (
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
          {/* Today's Attendance Status Donut */}
          <div className="min-w-0">
            <div className="mb-2.5 flex items-center justify-between text-[13px] font-medium text-[#0D0D0D]">
              <span>Today&apos;s Attendance Breakdown</span>
              <span className="text-[12px] font-normal text-[#6E6E6E]">{liveStats.total} staff</span>
            </div>
            {statusBreakdown.length === 0 ? (
              <EmptyChartBox message="No employees added yet. Add employees or mark attendance to view live breakdown." />
            ) : (
              <div className="flex h-[200px] items-center gap-2">
                <div className="h-full min-w-0 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusBreakdown}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={52}
                        outerRadius={76}
                        paddingAngle={2}
                      >
                        {statusBreakdown.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={
                              entry.name === 'Present'
                                ? STATUS_COLORS[0]
                                : entry.name === 'On Leave'
                                  ? STATUS_COLORS[1]
                                  : STATUS_COLORS[idx % STATUS_COLORS.length]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: 10,
                          border: '1px solid #E5E5E5',
                          fontSize: 11,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="w-[116px] shrink-0 space-y-2 text-[11px]">
                  {statusBreakdown.map((entry, idx) => (
                    <div key={entry.name} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-[#525252]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              entry.name === 'Present'
                                ? STATUS_COLORS[0]
                                : entry.name === 'On Leave'
                                  ? STATUS_COLORS[1]
                                  : STATUS_COLORS[idx % STATUS_COLORS.length],
                          }}
                        />
                        <span className="truncate">{entry.name}</span>
                      </span>
                      <span className="font-semibold tabular-nums text-[#0D0D0D]">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Department Attendance % Bar Chart */}
          <div className="min-w-0">
            <div className="mb-2.5 text-[13px] font-medium text-[#0D0D0D]">
              Attendance Rate by Department (%)
            </div>
            {deptBreakdown.length === 0 ? (
              <EmptyChartBox message="Department attendance chart will appear once employees are added." />
            ) : (
              <div className="h-[200px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptBreakdown} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                    <Bar dataKey="att" name="Attendance %" fill="#1A63DB" radius={[5, 5, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Monthly Attendance & On-Time Trend */}
          <div className="min-w-0">
            <div className="mb-2.5 text-[13px] font-medium text-[#0D0D0D]">
              Attendance &amp; On-Time Trend (%)
            </div>
            {!hasMonthlyTrend ? (
              <EmptyChartBox message="Monthly trend fills automatically as attendance snapshots are recorded." />
            ) : (
              <div className="h-[200px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                    <Line type="monotone" dataKey="avgAttendancePct" name="Attendance %" stroke="#1A63DB" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="onTimePct" name="On-Time %" stroke="#0D0D0D" strokeWidth={1.8} dot={{ r: 2.5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Check-In Location / Work Mode Split */}
          <div className="min-w-0">
            <div className="mb-2.5 text-[13px] font-medium text-[#0D0D0D]">
              {locationOrModeData.title}
            </div>
            {locationOrModeData.rows.length === 0 ? (
              <EmptyChartBox message="No check-ins or work modes logged yet." />
            ) : (
              <div className="h-[200px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={locationOrModeData.rows} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                    <Bar dataKey="count" name="Count" radius={[5, 5, 0, 0]} maxBarSize={36}>
                      {locationOrModeData.rows.map((entry, idx) => (
                        <Cell key={entry.name} fill={MODE_COLORS[idx % MODE_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
          <div className="min-w-0">
            <div className="mb-2.5 text-[13px] font-medium text-[#0D0D0D]">
              Gross Payroll Burn Trend (₹ Lakhs)
            </div>
            {!hasMonthlyTrend ? (
              <EmptyChartBox message="No monthly payroll snapshots recorded yet." />
            ) : (
              <div className="h-[200px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                    <Area type="monotone" dataKey="baseLakhs" stackId="1" stroke="#1A63DB" fill="#DBEAFE" name="Base (₹L)" />
                    <Area type="monotone" dataKey="variableLakhs" stackId="1" stroke="#0D0D0D" fill="#E5E5E5" name="Variable (₹L)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <div className="mb-2.5 text-[13px] font-medium text-[#0D0D0D]">
              Department Payroll Allocation (₹ Lakhs)
            </div>
            {!hasPayrollData ? (
              <EmptyChartBox message="No department payroll data available yet." />
            ) : (
              <div className="h-[200px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptBreakdown} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                    <Bar dataKey="payrollLakhs" name="Payroll (₹L)" fill="#1A63DB" radius={[5, 5, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Compact Live Summary Strip */}
      {canViewPayroll && pendingPayrollAmt > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3.5 py-2.5 text-[12px] text-[#525252]">
          <span>{formatINRCompactShort(pendingPayrollAmt)} in variable payroll inputs await review.</span>
          <button
            type="button"
            onClick={() => onRunPrompt('payroll approvals')}
            className="text-[11px] font-medium text-[#1A63DB] hover:underline"
          >
            Open Payroll Approvals →
          </button>
        </div>
      )}
    </div>
  )
}
