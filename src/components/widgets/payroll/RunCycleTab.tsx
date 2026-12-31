import { AlertTriangle, Check, CheckCircle2, Download, Eye, Lock, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import {
  computeSalaryBreakdown,
  formatINR,
  maskSensitiveValue,
  safeExportPayrollCsv,
  validatePayrollRun,
} from '../../../lib/payrollEngine'
import type { PayrollLineItem } from '../../../types/hrms'
import PayslipPrintModal from './PayslipPrintModal'

type StepId = 'periods' | 'validation' | 'preview' | 'approval' | 'payments'

const STEPS: { id: StepId; label: string }[] = [
  { id: 'periods', label: 'Periods' },
  { id: 'validation', label: 'Validation' },
  { id: 'preview', label: 'Preview' },
  { id: 'approval', label: 'Approval' },
  { id: 'payments', label: 'Payments & UTR' },
]

export default function RunCycleTab({ initialSub }: { initialSub?: string }) {
  const {
    role,
    employees,
    payrollRuns,
    payrollInputs,
    reimbursements,
    salaryStructures,
    statutoryRules,
    taxDeclarations,
    employeeBankInfo,
    createPayrollRun,
    updatePayrollRunStatus,
    publishPayrollRunPayslips,
    updateEmployeeBankInfo,
    logSecurityEvent,
  } = useHarchiq()

  const [step, setStep] = useState<StepId>(
    STEPS.some((s) => s.id === initialSub) ? (initialSub as StepId) : 'validation'
  )
  const [selectedRunId, setSelectedRunId] = useState(payrollRuns[0]?.id ?? '')
  const [overridden, setOverridden] = useState<Record<string, boolean>>({})
  const [holdMap, setHoldMap] = useState<Record<string, string>>({})
  const [paidUtr, setPaidUtr] = useState<Record<string, string>>({})
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({})
  const [slipLine, setSlipLine] = useState<PayrollLineItem | null>(null)
  const [newMonth, setNewMonth] = useState('January 2027')
  const [showNewPeriod, setShowNewPeriod] = useState(false)

  const run = payrollRuns.find((r) => r.id === selectedRunId) ?? payrollRuns[0]
  const defaultStruct = salaryStructures[0]
  const isLocked = run.status === 'Locked' || run.status === 'Paid'

  const lineItems = useMemo(
    () =>
      employees
        .filter((e) => run.selectedEmployeeIds.includes(e.id))
        .map((emp) =>
          computeSalaryBreakdown(
            emp,
            defaultStruct,
            run.id,
            emp.id === 'HQ-1011' ? 2 : 0,
            payrollInputs,
            reimbursements,
            taxDeclarations.find((t) => t.employeeId === emp.id),
            statutoryRules,
            holdMap
          )
        ),
    [employees, run, defaultStruct, payrollInputs, reimbursements, taxDeclarations, statutoryRules, holdMap]
  )

  const issues = useMemo(
    () => validatePayrollRun(run, employees, lineItems, employeeBankInfo, payrollInputs, reimbursements),
    [run, employees, lineItems, employeeBankInfo, payrollInputs, reimbursements]
  )

  const blockingCount = issues.filter((i) => i.severity === 'Blocking' && !overridden[i.id]).length
  const totalGross = lineItems.reduce((s, l) => s + l.grossPay, 0)
  const totalNet = lineItems.reduce((s, l) => s + l.netPay, 0)
  const totalDed = lineItems.reduce((s, l) => s + l.totalDeductions, 0)
  const matchedPaidCount = lineItems.filter((l) => paidUtr[l.employeeId]).length

  const exportBankAdvice = () => {
    safeExportPayrollCsv(
      `bank-advice-${run.id.toLowerCase()}.csv`,
      ['Employee ID', 'Name', 'Account (Masked)', 'IFSC', 'Net Pay (INR)', 'Mode'],
      lineItems.map((l) => {
        const emp = employees.find((e) => e.id === l.employeeId)
        const b = employeeBankInfo[l.employeeId]
        return {
          'Employee ID': l.employeeId,
          Name: emp?.name ?? l.employeeId,
          'Account (Masked)': maskSensitiveValue(b?.bankAccount, 4),
          IFSC: b?.ifsc ?? 'MISSING',
          'Net Pay (INR)': l.netPay,
          Mode: l.paymentMode,
        }
      })
    )
    logSecurityEvent('Bank Advice Exported', `Demo CSV exported for ${run.id}.`)
  }

  return (
    <div className="space-y-4 p-4">
      {/* Run Selector + Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={run.id}
            onChange={(e) => setSelectedRunId(e.target.value)}
            className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[12px] font-medium"
          >
            {payrollRuns.map((r) => (
              <option key={r.id} value={r.id}>{r.monthLabel} ({r.status})</option>
            ))}
          </select>
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${isLocked ? 'bg-[#F4F4F4] text-[#525252]' : 'bg-[#EFF6FF] text-[#1A63DB]'}`}>
            {run.status}
          </span>
        </div>

        {role === 'hr-admin' && (
          <button
            type="button"
            onClick={() => setShowNewPeriod((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11px] font-medium hover:bg-[#F4F4F4]"
          >
            <Plus className="h-3.5 w-3.5" /> New Period
          </button>
        )}
      </div>

      {showNewPeriod && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3 text-[12px]">
          <input type="text" value={newMonth} onChange={(e) => setNewMonth(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]" />
          <button
            type="button"
            onClick={() => {
              const created = createPayrollRun(newMonth, '2027-01-28', '2027-02-01')
              setSelectedRunId(created.id)
              setShowNewPeriod(false)
            }}
            className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[11px] font-medium text-white"
          >
            Create Draft Run
          </button>
        </div>
      )}

      {/* Horizontal 5-Step Guided Stepper */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
        {STEPS.map((s, idx) => {
          const active = step === s.id
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                active
                  ? 'border-[#1A63DB] bg-[#1A63DB] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#525252] hover:bg-[#F4F4F4]'
              }`}
            >
              {idx + 1}. {s.label}
            </button>
          )
        })}
      </div>

      {/* #2 PERIODS */}
      {step === 'periods' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {payrollRuns.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedRunId(r.id)}
              className={`rounded-2xl border p-4 text-left text-[12px] transition-colors ${
                r.id === run.id ? 'border-[#171717] bg-[#FAFAFA]' : 'border-[#E5E5E5] bg-white hover:border-[#D4D4D4]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#0D0D0D]">{r.monthLabel}</span>
                <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] font-medium">{r.status}</span>
              </div>
              <div className="mt-1.5 text-[11px] text-[#6E6E6E]">
                Cutoff: {r.cutoffDate} · Pay: {r.payDate}
              </div>
              <div className="mt-1 text-[11px] text-[#6E6E6E]">
                {r.selectedEmployeeIds.length} employees · {r.published ? 'Payslips Published' : 'Unpublished'}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* #3 VALIDATION */}
      {step === 'validation' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
            <span>
              <strong>{blockingCount}</strong> blocking issue(s) · <strong>{issues.length - blockingCount}</strong> warning(s)
            </span>
            <button
              type="button"
              disabled={blockingCount > 0}
              onClick={() => setStep('preview')}
              className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[11px] font-medium text-white disabled:opacity-40"
            >
              Proceed to Preview →
            </button>
          </div>

          <div className="space-y-2">
            {issues.map((iss) => (
              <div
                key={iss.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-[12px] ${
                  iss.severity === 'Blocking' ? 'border-[#FECACA] bg-[#FEF2F2]' : 'border-[#FDE68A] bg-[#FFFBEB]'
                }`}
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${iss.severity === 'Blocking' ? 'text-[#DC2626]' : 'text-[#B45309]'}`} />
                  <div>
                    <div className="font-medium text-[#0D0D0D]">{iss.category} ({iss.severity})</div>
                    <div className="text-[11px] text-[#525252]">{iss.message}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {iss.employeeId && (iss.category === 'Missing Bank' || iss.category === 'Missing PAN') && role === 'hr-admin' && (
                    <button
                      type="button"
                      onClick={() =>
                        updateEmployeeBankInfo(iss.employeeId!, {
                          bankAccount: '50100482917799',
                          ifsc: 'HDFC0000182',
                          pan: 'RSTUV6789W',
                          uan: '100984517799',
                        })
                      }
                      className="rounded-full bg-[#171717] px-3 py-1 text-[10px] font-medium text-white"
                    >
                      Add Demo Bank/PAN
                    </button>
                  )}
                  {iss.severity === 'Warning' && !overridden[iss.id] && (
                    <button
                      type="button"
                      onClick={() => setOverridden((prev) => ({ ...prev, [iss.id]: true }))}
                      className="rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[10px] font-medium"
                    >
                      Acknowledge
                    </button>
                  )}
                </div>
              </div>
            ))}
            {issues.length === 0 && (
              <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] p-4 text-center text-[12px] text-[#15803D]">
                <CheckCircle2 className="mx-auto mb-1 h-5 w-5" />
                All checks passed! Ready to preview and approve.
              </div>
            )}
          </div>
        </div>
      )}

      {/* #4 PREVIEW */}
      {step === 'preview' && (
        <div className="overflow-x-auto rounded-xl border border-[#EDEDED]">
          <table className="w-full min-w-[680px] border-collapse text-left text-[12px]">
            <thead className="border-b border-[#EDEDED] bg-[#FAFAFA] text-[11px] font-medium text-[#6E6E6E]">
              <tr>
                <th className="px-3 py-2.5">Employee</th>
                <th className="px-3 py-2.5">Paid / LOP</th>
                <th className="px-3 py-2.5 text-right">Gross</th>
                <th className="px-3 py-2.5 text-right">Deductions</th>
                <th className="px-3 py-2.5 text-right">Net Pay</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F4]">
              {lineItems.map((l) => {
                const emp = employees.find((e) => e.id === l.employeeId)
                const isHeld = Boolean(holdMap[l.employeeId])
                return (
                  <tr key={l.employeeId} className="hover:bg-[#FAFAFA]">
                    <td className="px-3 py-2.5 font-medium text-[#0D0D0D]">{emp?.name ?? l.employeeId}</td>
                    <td className="px-3 py-2.5 tabular-nums text-[#525252]">{l.paidDays} / {l.lopDays}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-[#0D0D0D]">{formatINR(l.grossPay)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-[#6E6E6E]">−{formatINR(l.totalDeductions)}</td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-[#0D0D0D]">{formatINR(l.netPay)}</td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button type="button" onClick={() => setSlipLine(l)} className="rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-medium hover:bg-[#F4F4F4]">
                          Breakdown
                        </button>
                        {!isLocked && (
                          <button
                            type="button"
                            onClick={() =>
                              setHoldMap((prev) => {
                                const next = { ...prev }
                                if (next[l.employeeId]) delete next[l.employeeId]
                                else next[l.employeeId] = 'Manual hold for review'
                                return next
                              })
                            }
                            className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${isHeld ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#F4F4F4] text-[#525252]'}`}
                          >
                            {isHeld ? 'Release' : 'Hold'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* #5 REVIEW & APPROVAL */}
      {step === 'approval' && (
        <div className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-[12px]">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div><span className="text-[11px] text-[#6E6E6E]">Total Gross</span><div className="text-[17px] font-semibold tabular-nums">{formatINR(totalGross)}</div></div>
            <div><span className="text-[11px] text-[#6E6E6E]">Total Deductions</span><div className="text-[17px] font-semibold tabular-nums">−{formatINR(totalDed)}</div></div>
            <div><span className="text-[11px] text-[#6E6E6E]">Net Payable</span><div className="text-[17px] font-bold tabular-nums text-[#1A63DB]">{formatINR(totalNet)}</div></div>
            <div><span className="text-[11px] text-[#6E6E6E]">Status</span><div className="text-[15px] font-semibold">{run.status}</div></div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[#EAEAEA] pt-3">
            {role === 'hr-admin' && !isLocked && run.status !== 'Pending Approval' && run.status !== 'Approved' && (
              <button
                type="button"
                disabled={blockingCount > 0}
                onClick={() => updatePayrollRunStatus(run.id, 'Pending Approval', 'Submitted by HR Admin')}
                className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white disabled:opacity-40"
              >
                Send for Executive Approval
              </button>
            )}
            {role === 'executive' && run.status === 'Pending Approval' && (
              <>
                <button
                  type="button"
                  onClick={() => updatePayrollRunStatus(run.id, 'Approved', 'Approved by Executive')}
                  className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-4 py-1.5 text-[12px] font-medium text-white"
                >
                  <Check className="h-3.5 w-3.5" /> Approve Run
                </button>
                <button
                  type="button"
                  onClick={() => updatePayrollRunStatus(run.id, 'Draft', 'Sent back for revision')}
                  className="rounded-full border border-[#FECACA] bg-white px-4 py-1.5 text-[12px] font-medium text-[#DC2626]"
                >
                  Send Back
                </button>
              </>
            )}
            <span className="self-center text-[11px] text-[#6E6E6E]">
              Maker-checker: HR submits, Executive grants final approval.
            </span>
          </div>
        </div>
      )}

      {/* #6 PAYMENTS & RECONCILIATION */}
      {step === 'payments' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-4 py-3 text-[12px]">
            <span>
              Reconciled UTRs: <strong>{matchedPaidCount} / {lineItems.length}</strong> · Net Total: <strong>{formatINR(totalNet)}</strong>
            </span>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportBankAdvice} className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-medium">
                <Download className="h-3.5 w-3.5" /> Export Bank Advice CSV
              </button>
              {role === 'hr-admin' && !isLocked && (
                <button
                  type="button"
                  onClick={() => {
                    updatePayrollRunStatus(run.id, 'Locked', 'Batch locked & payslips published')
                    publishPayrollRunPayslips(run.id, true)
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-3.5 py-1.5 text-[11px] font-medium text-white"
                >
                  <Lock className="h-3 w-3" /> Lock & Publish Payslips
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
            {lineItems.slice(0, 8).map((l) => {
              const emp = employees.find((e) => e.id === l.employeeId)
              const bank = employeeBankInfo[l.employeeId]
              const revealed = revealedIds[l.employeeId]
              return (
                <div key={l.employeeId} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[12px]">
                  <div>
                    <div className="font-medium text-[#0D0D0D]">{emp?.name}</div>
                    <div className="flex items-center gap-1.5 text-[11px] tabular-nums text-[#6E6E6E]">
                      <span>A/C: {revealed ? bank?.bankAccount ?? 'Missing' : maskSensitiveValue(bank?.bankAccount, 4)}</span>
                      {role === 'hr-admin' && bank?.bankAccount && (
                        <button
                          type="button"
                          onClick={() => {
                            setRevealedIds((p) => ({ ...p, [l.employeeId]: !p[l.employeeId] }))
                            logSecurityEvent('Bank A/C Revealed', `Unmasked account for ${l.employeeId}.`)
                          }}
                          className="text-[#1A63DB]"
                          title="Reveal masked account"
                        >
                          <Eye className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold tabular-nums">{formatINR(l.netPay)}</span>
                    {paidUtr[l.employeeId] ? (
                      <span className="rounded-full bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-medium text-[#15803D]">
                        Paid · {paidUtr[l.employeeId]}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setPaidUtr((p) => ({
                            ...p,
                            [l.employeeId]: `UTR${Math.floor(100000 + Math.random() * 899999)}`,
                          }))
                          logSecurityEvent('Payment Marked Paid', `Demo UTR recorded for ${l.employeeId}.`)
                        }}
                        className="rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-medium hover:bg-[#F4F4F4]"
                      >
                        Mark Paid
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {slipLine && (
        <PayslipPrintModal
          employee={employees.find((e) => e.id === slipLine.employeeId) ?? employees[0]}
          run={run}
          line={slipLine}
          bank={employeeBankInfo[slipLine.employeeId]}
          onClose={() => setSlipLine(null)}
        />
      )}
    </div>
  )
}
