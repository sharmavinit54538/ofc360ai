import { AlertTriangle, Check, FileText, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeSalaryBreakdown, formatINR } from '../../../lib/payrollEngine'
import type { PayrollLineItem } from '../../../types/hrms'
import PayslipPrintModal from './PayslipPrintModal'

type SubId = 'structures' | 'revisions' | 'fnf' | 'payslips'

export default function CompPeopleTab({ initialSub }: { initialSub?: string }) {
  const {
    role,
    currentUser,
    employees,
    assets,
    salaryStructures,
    salaryRevisions,
    finalSettlements,
    payrollRuns,
    payrollInputs,
    reimbursements,
    taxDeclarations,
    statutoryRules,
    employeeBankInfo,
    proposeSalaryRevision,
    updateSalaryRevisionStatus,
    updateFinalSettlement,
    getEmployeeById,
  } = useHarchiq()

  const allowedSubs: { id: SubId; label: string }[] = [
    ...(role === 'hr-admin' || role === 'executive' ? [{ id: 'structures' as SubId, label: '#14 Structures' }] : []),
    ...(role !== 'it-admin' ? [{ id: 'revisions' as SubId, label: '#10 Revisions' }] : []),
    ...(role === 'hr-admin' || role === 'executive' || role === 'it-admin' ? [{ id: 'fnf' as SubId, label: '#9 Final Settlement' }] : []),
    { id: 'payslips', label: '#7 Payslips' },
  ]

  const [sub, setSub] = useState<SubId>(
    initialSub && allowedSubs.some((s) => s.id === initialSub)
      ? (initialSub as SubId)
      : allowedSubs[0].id
  )

  const [simCtc, setSimCtc] = useState('1800000')
  const [revEmpId, setRevEmpId] = useState(employees[0]?.id ?? '')
  const [revNewCtc, setRevNewCtc] = useState('')
  const [revReason, setRevReason] = useState<'Annual Increment' | 'Promotion' | 'Market Adjustment' | 'Role Change'>('Annual Increment')
  const [activeSlip, setActiveSlip] = useState<{ empId: string; runIdx: number; line: PayrollLineItem } | null>(null)

  const defaultStruct = salaryStructures[0]
  const simAnnual = Math.max(0, Number(simCtc) || 0)
  const simMonthly = Math.round(simAnnual / 12)
  const simBasic = Math.round(simMonthly * 0.45)
  const simHra = Math.round(simBasic * 0.5)
  const simSpec = Math.max(0, simMonthly - simBasic - simHra - 1600)

  const handleProposeRev = (e: FormEvent) => {
    e.preventDefault()
    const emp = getEmployeeById(revEmpId)
    if (!emp || !revNewCtc) return
    proposeSalaryRevision({
      employeeId: emp.id,
      effectiveDate: '2027-02-01',
      reason: revReason,
      previousCTC: emp.annualCtc,
      newCTC: Number(revNewCtc) || emp.annualCtc,
      structureId: 'STR-STD',
      proposedByRole: role,
    })
    setRevNewCtc('')
  }

  return (
    <div className="space-y-4 p-4">
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
        {allowedSubs.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSub(s.id)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-medium ${
              sub === s.id ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E5E5E5] text-[#525252]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* #14 STRUCTURES & LIVE CTC SIMULATOR */}
      {sub === 'structures' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {salaryStructures.map((st) => (
              <div key={st.id} className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-[12px]">
                <div className="font-semibold text-[#0D0D0D]">{st.name}</div>
                <p className="mt-1 text-[11px] text-[#6E6E6E]">{st.description}</p>
                <div className="mt-2.5 space-y-1 border-t border-[#EAEAEA] pt-2 text-[11px] text-[#525252]">
                  {st.components.map((c) => (
                    <div key={c.id} className="flex justify-between">
                      <span>{c.name}</span>
                      <span className="tabular-nums">{c.mode === '% of CTC' || c.mode === '% of Basic' || c.mode === 'Configurable Rate' ? `${c.value}%` : c.mode === 'Fixed ₹' ? formatINR(c.value) : 'Residual'}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4 text-[12px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#0D0D0D]">Live CTC Split Simulator</span>
              <input type="number" value={simCtc} onChange={(e) => setSimCtc(e.target.value)} className="w-[150px] rounded-lg border border-[#E5E5E5] px-2.5 py-1 text-base sm:text-[12px] tabular-nums" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl bg-[#FAFAFA] p-2.5"><div className="text-[10px] text-[#6E6E6E]">Monthly Basic</div><div className="font-semibold tabular-nums">{formatINR(simBasic)}</div></div>
              <div className="rounded-xl bg-[#FAFAFA] p-2.5"><div className="text-[10px] text-[#6E6E6E]">HRA</div><div className="font-semibold tabular-nums">{formatINR(simHra)}</div></div>
              <div className="rounded-xl bg-[#FAFAFA] p-2.5"><div className="text-[10px] text-[#6E6E6E]">Special Allow.</div><div className="font-semibold tabular-nums">{formatINR(simSpec)}</div></div>
              <div className="rounded-xl bg-[#EFF6FF] p-2.5"><div className="text-[10px] text-[#1A63DB]">Est. Monthly Gross</div><div className="font-semibold tabular-nums text-[#1A63DB]">{formatINR(simMonthly)}</div></div>
            </div>
          </div>
        </div>
      )}

      {/* #10 SALARY REVISIONS */}
      {sub === 'revisions' && (
        <div className="space-y-3">
          {role === 'hr-admin' && (
            <form onSubmit={handleProposeRev} className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3.5 sm:grid-cols-4">
              <select value={revEmpId} onChange={(e) => setRevEmpId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
                {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <select value={revReason} onChange={(e) => setRevReason(e.target.value as typeof revReason)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
                <option value="Annual Increment">Annual Increment</option>
                <option value="Promotion">Promotion</option>
                <option value="Market Adjustment">Market Adjustment</option>
                <option value="Role Change">Role Change</option>
              </select>
              <input type="number" required value={revNewCtc} onChange={(e) => setRevNewCtc(e.target.value)} placeholder="New Annual CTC ₹" className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]" />
              <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white">Propose Revision</button>
            </form>
          )}

          <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
            {salaryRevisions
              .filter((r) => role === 'hr-admin' || role === 'executive' || r.employeeId === currentUser.id)
              .map((r) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-[12px]">
                  <div>
                    <div className="font-semibold text-[#0D0D0D]">
                      {getEmployeeById(r.employeeId)?.name ?? r.employeeId} · {r.reason}
                    </div>
                    <div className="text-[11px] tabular-nums text-[#6E6E6E]">
                      {formatINR(r.previousCTC)} → <strong>{formatINR(r.newCTC)}</strong> (+{r.incrementPct}%) · Eff. {r.effectiveDate}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] font-medium">{r.status}</span>
                    {role === 'executive' && r.status === 'Pending Approval' && (
                      <>
                        <button type="button" onClick={() => updateSalaryRevisionStatus(r.id, 'Approved')} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#15803D]"><Check className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => updateSalaryRevisionStatus(r.id, 'Rejected')} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#DC2626]"><X className="h-3.5 w-3.5" /></button>
                      </>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* #9 FINAL SETTLEMENT (FnF) */}
      {sub === 'fnf' && (
        <div className="space-y-3">
          {finalSettlements.map((f) => {
            const emp = getEmployeeById(f.employeeId)
            const unreturned = assets.filter((a) => a.assignedToEmployeeId === f.employeeId)
            return (
              <div key={f.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4 text-[12px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[14px] font-semibold text-[#0D0D0D]">
                      {emp?.name ?? f.employeeId} · Final Settlement ({f.id})
                    </div>
                    <div className="text-[11px] text-[#6E6E6E]">
                      Last Working Day: {f.lastWorkingDay} · Payable Days: {f.payableDays}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[11px] font-medium text-[#B45309]">
                    {f.status}
                  </span>
                </div>

                {unreturned.length > 0 && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-[11px] text-[#991B1B]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div>
                      <strong>Pending Asset Return ({unreturned.length}):</strong>{' '}
                      {unreturned.map((a) => `${a.name} (${a.id})`).join(', ')}. Never auto-deducted — requires explicit HR recovery review.
                    </div>
                  </div>
                )}

                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#EDEDED] pt-3 sm:grid-cols-4">
                  <div><span className="text-[10px] text-[#6E6E6E]">Earned Salary</span><div className="font-semibold tabular-nums">{formatINR(f.earnedSalaryINR)}</div></div>
                  <div><span className="text-[10px] text-[#6E6E6E]">Leave Encashment</span><div className="font-semibold tabular-nums">{formatINR(f.leaveEncashmentINR)}</div></div>
                  <div><span className="text-[10px] text-[#6E6E6E]">TDS / Deductions</span><div className="font-semibold tabular-nums">−{formatINR(f.tdsAdjustmentINR + f.assetRecoveryINR)}</div></div>
                  <div><span className="text-[10px] text-[#1A63DB]">Net Settlement</span><div className="font-bold tabular-nums text-[#1A63DB]">{formatINR(f.netSettlementINR)}</div></div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {role === 'it-admin' && !f.assetClearanceDone && (
                    <button type="button" onClick={() => updateFinalSettlement(f.id, { assetClearanceDone: true })} className="rounded-full bg-[#171717] px-3 py-1.5 text-[11px] font-medium text-white">
                      Confirm Asset Return
                    </button>
                  )}
                  {role === 'executive' && f.status !== 'Approved' && (
                    <button type="button" onClick={() => updateFinalSettlement(f.id, { status: 'Approved' })} className="rounded-full bg-[#15803D] px-3.5 py-1.5 text-[11px] font-medium text-white">
                      Approve Final Settlement
                    </button>
                  )}
                </div>

                <p className="mt-2.5 text-[10px] text-[#8E8E8E]">
                  Gratuity & statutory dues calculations are indicative — verify eligibility and taxability under applicable law.
                </p>
              </div>
            )
          })}
        </div>
      )}

      {/* #7 PAYSLIPS */}
      {sub === 'payslips' && (
        <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
          {(role === 'hr-admin' ? employees.slice(0, 8) : [currentUser]).map((emp) => {
            const run = payrollRuns[1] ?? payrollRuns[0]
            const line = computeSalaryBreakdown(
              emp,
              defaultStruct,
              run.id,
              0,
              payrollInputs,
              reimbursements,
              taxDeclarations.find((t) => t.employeeId === emp.id),
              statutoryRules
            )
            return (
              <div key={emp.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[12px]">
                <div>
                  <div className="font-medium text-[#0D0D0D]">{emp.name} · {run.monthLabel}</div>
                  <div className="text-[11px] tabular-nums text-[#6E6E6E]">Net Pay: {formatINR(line.netPay)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSlip({ empId: emp.id, runIdx: 1, line })}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11px] font-medium hover:bg-[#F4F4F4]"
                >
                  <FileText className="h-3.5 w-3.5" /> View / Print Payslip
                </button>
              </div>
            )
          })}
        </div>
      )}

      {activeSlip && (
        <PayslipPrintModal
          employee={employees.find((e) => e.id === activeSlip.empId) ?? currentUser}
          run={payrollRuns[activeSlip.runIdx] ?? payrollRuns[0]}
          line={activeSlip.line}
          bank={employeeBankInfo[activeSlip.empId]}
          onClose={() => setActiveSlip(null)}
        />
      )}
    </div>
  )
}
