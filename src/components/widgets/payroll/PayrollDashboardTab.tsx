import { ArrowRight } from 'lucide-react'
import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DEPARTMENTS, useHarchiq } from '../../../data/harchiqStore'
import {
  computeSalaryBreakdown,
  formatINRCompact,
} from '../../../lib/payrollEngine'

interface PayrollDashboardTabProps {
  onJump: (tab: 'run-cycle' | 'inputs-claims' | 'comp-people' | 'compliance-reports', sub?: string) => void
}

export default function PayrollDashboardTab({ onJump }: PayrollDashboardTabProps) {
  const {
    employees,
    payrollRuns,
    payrollInputs,
    reimbursements,
    finalSettlements,
    salaryStructures,
    statutoryRules,
    taxDeclarations,
  } = useHarchiq()

  const activeRun = payrollRuns[0]
  const defaultStruct = salaryStructures[0]

  const lines = useMemo(
    () =>
      employees
        .filter((e) => activeRun?.selectedEmployeeIds.includes(e.id))
        .map((emp) =>
          computeSalaryBreakdown(
            emp,
            defaultStruct,
            activeRun.id,
            emp.id === 'HQ-1011' ? 2 : 0,
            payrollInputs,
            reimbursements,
            taxDeclarations.find((t) => t.employeeId === emp.id),
            statutoryRules
          )
        ),
    [employees, activeRun, defaultStruct, payrollInputs, reimbursements, taxDeclarations, statutoryRules]
  )

  const totalNet = lines.reduce((s, l) => s + l.netPay, 0)
  const totalGross = lines.reduce((s, l) => s + l.grossPay, 0)
  const totalEmployer = lines.reduce(
    (s, l) => s + Object.values(l.employerContributions).reduce((a, b) => a + b, 0),
    0
  )
  const pendingActions =
    payrollInputs.filter((p) => p.status === 'Pending').length +
    reimbursements.filter((c) => c.status === 'Pending Manager' || c.status === 'Pending HR').length +
    finalSettlements.filter((f) => f.status !== 'Settled').length

  const trendData = [
    { month: 'Oct', cost: Number(((totalGross * 0.94) / 100000).toFixed(1)) },
    { month: 'Nov', cost: Number(((totalGross * 0.97) / 100000).toFixed(1)) },
    { month: 'Dec', cost: Number((totalGross / 100000).toFixed(1)) },
  ]

  const deptData = DEPARTMENTS.map((d) => {
    const deptCost = lines
      .filter((l) => employees.find((e) => e.id === l.employeeId)?.department === d)
      .reduce((s, l) => s + l.grossPay, 0)
    return { name: d.split(' ')[0], value: Number((deptCost / 100000).toFixed(1)) }
  })

  return (
    <div className="space-y-4 p-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Active Cycle Net Pay</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">
            {formatINRCompact(totalNet)}
          </div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Total Monthly Cost</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">
            {formatINRCompact(totalGross + totalEmployer)}
          </div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Employees Ready</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">
            {lines.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Pending Actions</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#B45309]">
            {pendingActions}
          </div>
        </div>
      </div>

      {/* Active Run Progress Strip */}
      {activeRun && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] px-4 py-3 text-[12px]">
          <div>
            <span className="font-semibold text-[#0D0D0D]">{activeRun.monthLabel}</span>
            <span className="mx-2 text-[#D4D4D4]">·</span>
            <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">
              {activeRun.status}
            </span>
            <span className="ml-2 text-[#6E6E6E]">Pay Date: {activeRun.payDate}</span>
          </div>
          <button
            type="button"
            onClick={() => onJump('run-cycle', 'validation')}
            className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[11px] font-medium text-white hover:bg-[#1554BE]"
          >
            Continue Run <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="mb-2 text-[12px] font-medium text-[#525252]">
            Monthly Payroll Trend (₹ Lakhs)
          </div>
          <div className="h-[190px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                <Bar dataKey="cost" fill="#1A63DB" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="mb-2 text-[12px] font-medium text-[#525252]">
            Department Cost Breakdown (₹ Lakhs)
          </div>
          <div className="h-[190px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                <Bar dataKey="value" fill="#171717" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => onJump('run-cycle', 'validation')} className="rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium hover:bg-[#F4F4F4]">
          Run Validation
        </button>
        <button type="button" onClick={() => onJump('inputs-claims', 'variable-inputs')} className="rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium hover:bg-[#F4F4F4]">
          Add Variable Input
        </button>
        <button type="button" onClick={() => onJump('inputs-claims', 'reimbursements')} className="rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium hover:bg-[#F4F4F4]">
          Review Claims
        </button>
        <button type="button" onClick={() => onJump('compliance-reports', 'reports')} className="rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium hover:bg-[#F4F4F4]">
          Generate Reports
        </button>
      </div>
    </div>
  )
}
