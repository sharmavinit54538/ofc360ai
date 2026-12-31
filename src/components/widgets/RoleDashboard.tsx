import {
  CalendarDays,
  Check,
  Clock,
  Laptop,
  LogIn,
  LogOut,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  DEPARTMENTS,
  formatINR,
  formatINRCompact,
  useHarchiq,
} from '../../data/harchiqStore'
import { getTimeGreeting } from '../../lib/intentRouter'
import DashboardNoticeStrip from './announcements/DashboardNoticeStrip'

interface RoleDashboardProps {
  onRunPrompt: (prompt: string) => void
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-3">
      <div className="text-[11px] font-medium text-[#6E6E6E]">{label}</div>
      <div className="mt-1 text-[20px] font-semibold tracking-[-0.02em] tabular-nums text-[#0D0D0D]">
        {value}
      </div>
      {hint && <div className="mt-0.5 text-[11px] text-[#6E6E6E]">{hint}</div>}
    </div>
  )
}

export default function RoleDashboard({ onRunPrompt }: RoleDashboardProps) {
  const {
    role,
    currentUser,
    employees,
    leaveRequests,
    payrollInputs,
    accessRequests,
    assets,
    assetRequests,
    updateLeaveStatus,
    toggleCheckIn,
    updateAccessRequest,
    getEmployeeById,
  } = useHarchiq()

  const deptChartData = useMemo(
    () =>
      DEPARTMENTS.map((dept) => ({
        name: dept.split(' ')[0],
        count: employees.filter((e) => e.department === dept).length,
      })),
    [employees]
  )

  const totalAnnualCtc = useMemo(
    () => employees.reduce((acc, e) => acc + e.annualCtc, 0),
    [employees]
  )
  const monthlyPayroll = Math.round(totalAnnualCtc / 12)
  const presentToday = useMemo(
    () => employees.filter((e) => e.checkedInToday).length,
    [employees]
  )
  const pendingLeaves = useMemo(
    () => leaveRequests.filter((l) => l.status === 'Pending'),
    [leaveRequests]
  )
  const pendingPayroll = useMemo(
    () => payrollInputs.filter((p) => p.status === 'Pending'),
    [payrollInputs]
  )

  const assetStrip = useMemo(() => {
    if (role === 'it-admin') {
      const inStock = assets.filter((a) => a.status === 'In Stock').length
      const inRepair = assets.filter((a) => a.status === 'In Repair').length
      const pending = assetRequests.filter((r) =>
        r.status === 'Pending IT' || r.status === 'Approved'
      ).length
      return {
        label: `Assets: ${inStock} In Stock · ${inRepair} In Repair · ${pending} Pending Requests`,
        prompt: 'Assets & Inventory',
      }
    }
    if (role === 'hr-admin') {
      const offboardIds = new Set(employees.filter((e) => e.status === 'Offboarding').map((e) => e.id))
      const clearances = assets.filter((a) => a.assignedToEmployeeId && offboardIds.has(a.assignedToEmployeeId)).length
      const unack = assets.filter((a) => a.ackStatus === 'Pending').length
      return {
        label: `Assets: ${clearances} Pending Clearances · ${unack} Unacknowledged Handovers`,
        prompt: 'asset clearance',
      }
    }
    if (role === 'executive') {
      const totalVal = assets.reduce((s, a) => s + a.purchaseCostINR, 0)
      const util = assets.length ? Math.round((assets.filter((a) => a.status === 'Assigned').length / assets.length) * 100) : 0
      return {
        label: `Assets: ${formatINRCompact(totalVal)} Total Value · ${util}% Utilization`,
        prompt: 'asset clearance',
      }
    }
    if (role === 'manager') {
      const reportIds = new Set(employees.filter((e) => e.managerId === currentUser.id).map((e) => e.id))
      const teamDevices = assets.filter((a) => a.assignedToEmployeeId && reportIds.has(a.assignedToEmployeeId)).length
      const teamReqs = assetRequests.filter((r) => reportIds.has(r.employeeId) && r.status === 'Pending Manager').length
      return {
        label: `Team Assets: ${teamDevices} Devices · ${teamReqs} Pending Approvals`,
        prompt: 'Assets & Inventory',
      }
    }
    const mine = assets.filter((a) => a.assignedToEmployeeId === currentUser.id).length
    return {
      label: `My Assigned Devices: ${mine}`,
      prompt: 'my assets',
    }
  }, [role, assets, assetRequests, employees, currentUser.id])

  const assetStripBtn = (
    <button
      type="button"
      onClick={() => onRunPrompt(assetStrip.prompt)}
      className="flex w-full items-center justify-between rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3.5 py-2.5 text-left text-[12px] font-medium text-[#0D0D0D] transition-colors hover:border-[#171717]"
    >
      <span>{assetStrip.label}</span>
      <span className="text-[11px] font-medium text-[#1A63DB]">Open →</span>
    </button>
  )

  // 1. HR ADMIN DASHBOARD (ChatGPT-style clean answer layout)
  if (role === 'hr-admin') {
    return (
      <div className="animate-harchiq-rise space-y-4">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <StatCard label="Total Headcount" value={employees.length} hint="Active org records" />
          <StatCard
            label="Present Today"
            value={presentToday}
            hint={`${Math.round((presentToday / Math.max(1, employees.length)) * 100)}% checked in`}
          />
          <StatCard
            label="Pending Leaves"
            value={pendingLeaves.length}
            hint="Awaiting review"
          />
          <StatCard
            label="Monthly Payroll Est."
            value={formatINRCompact(monthlyPayroll)}
            hint={`${pendingPayroll.length} inputs pending`}
          />
        </div>

        {assetStripBtn}

        <DashboardNoticeStrip onRunPrompt={onRunPrompt} />

        {/* Dept Bar Chart */}
        <div>
          <div className="mb-2 text-[12px] font-medium text-[#525252]">
            Headcount by Department
          </div>
          <div className="h-[200px] min-w-0 w-full rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-2 sm:h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#6E6E6E' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#6E6E6E' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(0,0,0,0.03)' }}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #E5E5E5',
                    fontSize: 12,
                    boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
                  }}
                />
                <Bar dataKey="count" fill="#171717" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending Approvals Inline Queue */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[12px] font-medium text-[#525252]">
              Pending Leave Approvals
            </span>
            <button
              type="button"
              onClick={() => onRunPrompt('Payroll approvals')}
              className="text-[11px] font-medium text-[#1A63DB] hover:underline"
            >
              Review payroll ({pendingPayroll.length})
            </button>
          </div>
          <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
            {pendingLeaves.slice(0, 3).map((req) => {
              const emp = getEmployeeById(req.employeeId)
              return (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[12px]"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[#0D0D0D]">
                      {emp?.name ?? req.employeeId} · {req.type}
                    </div>
                    <div className="truncate text-[11px] text-[#6E6E6E]">
                      {req.startDate} ({req.days}d) — {req.reason}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateLeaveStatus(req.id, 'Approved')}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#15803D] hover:border-[#15803D] hover:bg-[#F0FDF4]"
                      aria-label="Approve"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateLeaveStatus(req.id, 'Rejected')}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#DC2626] hover:border-[#DC2626] hover:bg-[#FEF2F2]"
                      aria-label="Reject"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
            {pendingLeaves.length === 0 && (
              <div className="px-3.5 py-4 text-center text-[12px] text-[#6E6E6E]">
                All leave requests are cleared.
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // 2. EXECUTIVE DASHBOARD
  if (role === 'executive') {
    const growthData = [
      { month: 'Jul', count: Math.max(8, employees.length - 6) },
      { month: 'Aug', count: Math.max(9, employees.length - 5) },
      { month: 'Sep', count: Math.max(10, employees.length - 4) },
      { month: 'Oct', count: Math.max(11, employees.length - 3) },
      { month: 'Nov', count: Math.max(12, employees.length - 1) },
      { month: 'Dec', count: employees.length },
    ]
    return (
      <div className="animate-harchiq-rise space-y-4 rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0D0D0D]">Executive Summary</h3>
          <p className="text-[12px] text-[#6E6E6E]">
            Growth velocity, payroll burn, and leadership alerts
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <StatCard label="Org Headcount" value={employees.length} hint="+37% YoY" />
          <StatCard label="Monthly Burn" value={formatINRCompact(monthlyPayroll)} hint="Base CTC run-rate" />
          <StatCard label="Attrition Rate" value="4.2%" hint="Trailing 12 months" />
          <StatCard label="Hiring Velocity" value="3.4 wks" hint="Avg. time-to-fill" />
        </div>

        <div>
          <div className="mb-2 text-[12px] font-medium text-[#525252]">
            Headcount Growth (6 Months)
          </div>
          <div className="h-[200px] min-w-0 w-full rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-2 sm:h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthData} margin={{ top: 10, right: 14, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #E5E5E5',
                    fontSize: 12,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#171717"
                  strokeWidth={2}
                  dot={{ r: 3.5, fill: '#171717' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-[#EDEDED] px-3.5 py-2.5 text-[12px]">
            <div className="font-medium text-[#0D0D0D]">Budget Split</div>
            <div className="mt-1 text-[#6E6E6E]">
              Eng 38% · Sales 24% · Product 18% · Ops/G&A 20%
            </div>
          </div>
          <div className="rounded-xl border border-[#EDEDED] px-3.5 py-2.5 text-[12px]">
            <div className="font-medium text-[#0D0D0D]">Executive Alerts</div>
            <div className="mt-1 text-[#6E6E6E]">
              {pendingPayroll.length} payroll inputs awaiting sign-off
            </div>
          </div>
        </div>
      </div>
    )
  }

  // 3. MANAGER DASHBOARD
  if (role === 'manager') {
    const directReports = employees.filter((e) => e.managerId === currentUser.id)
    const teamPresent = directReports.filter((e) => e.checkedInToday).length
    const teamLeaves = pendingLeaves.filter((l) =>
      directReports.some((r) => r.id === l.employeeId)
    )
    return (
      <div className="animate-harchiq-rise space-y-4 rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
            {currentUser.department} Team Dashboard
          </h3>
          <p className="text-[12px] text-[#6E6E6E]">
            Direct reports & approvals for {currentUser.name}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <StatCard label="My Team Size" value={directReports.length} hint="Direct reports" />
          <StatCard label="Present Today" value={teamPresent} hint={`of ${directReports.length} online`} />
          <StatCard label="Pending Leaves" value={teamLeaves.length} hint="Team requests" />
          <StatCard label="Open Roles" value={2} hint="1 Sr. Eng · 1 QA" />
        </div>

        <div>
          <div className="mb-2 text-[12px] font-medium text-[#525252]">Team Leave Requests</div>
          <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
            {teamLeaves.map((req) => {
              const emp = getEmployeeById(req.employeeId)
              return (
                <div key={req.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[12px]">
                  <div className="min-w-0">
                    <div className="font-medium text-[#0D0D0D]">
                      {emp?.name} · {req.type} ({req.days}d)
                    </div>
                    <div className="truncate text-[11px] text-[#6E6E6E]">{req.reason}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateLeaveStatus(req.id, 'Approved')}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#15803D] hover:bg-[#F0FDF4]"
                      aria-label="Approve"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateLeaveStatus(req.id, 'Rejected')}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#DC2626] hover:bg-[#FEF2F2]"
                      aria-label="Reject"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
            {teamLeaves.length === 0 && (
              <div className="px-3.5 py-4 text-center text-[12px] text-[#6E6E6E]">
                No pending leave requests from your direct reports.
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // 4. EMPLOYEE SELF-SERVICE DASHBOARD
  if (role === 'employee') {
    const manager = getEmployeeById(currentUser.managerId)
    const netMonthly = Math.round((currentUser.annualCtc / 12) * 0.88)
    return (
      <div className="animate-harchiq-rise space-y-4 rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-[16px] font-semibold text-[#0D0D0D]">
              {getTimeGreeting()}, {currentUser.name.split(' ')[0]}
            </h3>
            <p className="text-[12px] text-[#6E6E6E]">
              {currentUser.designation} · {currentUser.location}
            </p>
          </div>

          <button
            type="button"
            onClick={() => toggleCheckIn(currentUser.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
              currentUser.checkedInToday
                ? 'border border-[#E5E5E5] bg-white text-[#0D0D0D] hover:bg-[#F4F4F4]'
                : 'bg-[#171717] text-white hover:opacity-90'
            }`}
          >
            {currentUser.checkedInToday ? (
              <>
                <LogOut className="h-3.5 w-3.5" />
                Check Out
              </>
            ) : (
              <>
                <LogIn className="h-3.5 w-3.5" />
                Check In
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <StatCard
            label="Today's Status"
            value={currentUser.checkedInToday ? 'Checked In' : 'Not In'}
            hint={currentUser.checkInTime ?? 'Tap button above'}
          />
          <StatCard label="Casual Leave" value={currentUser.leaveBalance.cl} hint="Days remaining" />
          <StatCard label="Sick Leave" value={currentUser.leaveBalance.sl} hint="Days remaining" />
          <StatCard label="Earned Leave" value={currentUser.leaveBalance.el} hint="Days remaining" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[#EDEDED] px-3.5 py-3 text-[12px]">
            <div className="flex items-center gap-1.5 font-medium text-[#0D0D0D]">
              <Clock className="h-3.5 w-3.5 text-[#6E6E6E]" />
              Latest Payslip (Est. Net)
            </div>
            <div className="mt-1 text-[16px] font-semibold tabular-nums text-[#0D0D0D]">
              {formatINR(netMonthly)}
            </div>
            <button
              type="button"
              onClick={() => onRunPrompt('My payslip')}
              className="mt-1.5 text-[11px] font-medium text-[#1A63DB] hover:underline"
            >
              View full breakdown
            </button>
          </div>
          <div className="rounded-xl border border-[#EDEDED] px-3.5 py-3 text-[12px]">
            <div className="flex items-center gap-1.5 font-medium text-[#0D0D0D]">
              <CalendarDays className="h-3.5 w-3.5 text-[#6E6E6E]" />
              Upcoming Holidays
            </div>
            <div className="mt-1 space-y-0.5 text-[#6E6E6E]">
              <div>Jan 14 · Makar Sankranti (Jaipur)</div>
              <div>Jan 26 · Republic Day</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onRunPrompt('Apply leave')}
            className="rounded-full bg-[#171717] px-3.5 py-1.5 text-[12px] font-medium text-white hover:opacity-90"
          >
            Apply Leave
          </button>
          {manager && (
            <button
              type="button"
              onClick={() => onRunPrompt(`Search ${manager.name}`)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
            >
              <User className="h-3.5 w-3.5 text-[#6E6E6E]" />
              View My Manager ({manager.name.split(' ')[0]})
            </button>
          )}
        </div>
      </div>
    )
  }

  // 5. IT ADMIN DASHBOARD
  const pendingAccess = accessRequests.filter((r) => r.status === 'Pending')
  const approvedSessions = accessRequests.filter((r) => r.status === 'Approved').length
  return (
    <div className="animate-harchiq-rise space-y-4 rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[15px] font-semibold text-[#0D0D0D]">IT & Security Dashboard</h3>
          <p className="text-[12px] text-[#6E6E6E]">
            SSO requests default to Pending / Read-Only until explicitly assigned
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRunPrompt('IT access & SSO')}
          className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
        >
          Manage Devices
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Active SSO" value={approvedSessions + 11} hint="Google Workspace" />
        <StatCard label="Assigned Devices" value={employees.length} hint="Encrypted & tracked" />
        <StatCard label="Pending Access" value={pendingAccess.length} hint="Safe read-only default" />
        <StatCard label="Security Score" value="98%" hint="All audits passing" />
      </div>

      <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
        {pendingAccess.map((req) => (
          <div key={req.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[12px]">
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-medium text-[#0D0D0D]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#6E6E6E]" />
                {req.name}
                <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">
                  Pending / Read-Only
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#6E6E6E]">
                <Laptop className="h-3 w-3" />
                {req.device} · {req.timestamp}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updateAccessRequest(req.id, 'Approved', 'employee')}
                className="rounded-full bg-[#171717] px-3 py-1 text-[11px] font-medium text-white hover:opacity-90"
              >
                Approve (Employee)
              </button>
              <button
                type="button"
                onClick={() => updateAccessRequest(req.id, 'Revoked', 'pending-readonly')}
                className="rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] text-[#DC2626] hover:bg-[#FEF2F2]"
              >
                Revoke
              </button>
            </div>
          </div>
        ))}
        {pendingAccess.length === 0 && (
          <div className="px-3.5 py-4 text-center text-[12px] text-[#6E6E6E]">
            No pending SSO access requests.
          </div>
        )}
      </div>
    </div>
  )
}
