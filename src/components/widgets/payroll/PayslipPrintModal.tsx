import { Printer, X } from 'lucide-react'
import {
  amountToIndianWords,
  formatINR,
  maskSensitiveValue,
} from '../../../lib/payrollEngine'
import type { Employee, EmployeeBankInfo, PayrollLineItem, PayrollRun } from '../../../types/hrms'

interface PayslipPrintModalProps {
  employee: Employee
  run: PayrollRun
  line: PayrollLineItem
  bank?: EmployeeBankInfo
  onClose: () => void
}

export default function PayslipPrintModal({
  employee,
  run,
  line,
  bank,
  onClose,
}: PayslipPrintModalProps) {
  const isProvisional = run.status !== 'Paid' && run.status !== 'Locked'

  const handlePrint = () => {
    document.body.classList.add('printing-payslip')
    window.print()
    setTimeout(() => document.body.classList.remove('printing-payslip'), 300)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="harchiq-scroll max-h-[92dvh] w-full max-w-[700px] overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[13px] font-semibold text-[#0D0D0D]">
            Payslip · {run.monthLabel}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0D0D0D] px-3.5 py-1.5 text-[11px] font-medium text-white hover:bg-[#262626]"
            >
              <Printer className="h-3.5 w-3.5" /> Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1 text-[#6E6E6E] hover:bg-[#F4F4F4]"
              aria-label="Close payslip"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          id="printable-payslip"
          className="relative overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-5 text-[12px]"
        >
          {isProvisional && (
            <div className="mb-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1.5 text-center text-[11px] font-medium text-[#92400E]">
              Provisional / Demo Payslip — Cycle status: {run.status}
            </div>
          )}

          {/* Company Header */}
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EDEDED] pb-4">
            <div>
              <div className="text-[16px] font-bold tracking-[-0.02em] text-[#0D0D0D]">
                Harchiq · Ofc360
              </div>
              <div className="text-[11px] text-[#6E6E6E]">Jaipur HQ, Rajasthan, India</div>
            </div>
            <div className="text-right">
              <div className="text-[13px] font-semibold text-[#0D0D0D]">
                Salary Slip — {run.monthLabel}
              </div>
              <div className="text-[11px] text-[#6E6E6E]">Pay Date: {run.payDate}</div>
            </div>
          </div>

          {/* Employee Meta */}
          <div className="mt-4 grid grid-cols-2 gap-3 text-[11px] sm:grid-cols-3">
            <div><span className="text-[#6E6E6E]">Name</span><div className="font-semibold text-[#0D0D0D]">{employee.name}</div></div>
            <div><span className="text-[#6E6E6E]">Employee ID</span><div className="font-medium tabular-nums text-[#0D0D0D]">{employee.id}</div></div>
            <div><span className="text-[#6E6E6E]">Department</span><div className="font-medium text-[#0D0D0D]">{employee.department}</div></div>
            <div><span className="text-[#6E6E6E]">Designation</span><div className="font-medium text-[#0D0D0D]">{employee.designation}</div></div>
            <div><span className="text-[#6E6E6E]">Bank A/C</span><div className="font-medium tabular-nums text-[#0D0D0D]">{maskSensitiveValue(bank?.bankAccount, 4)}</div></div>
            <div><span className="text-[#6E6E6E]">PAN</span><div className="font-medium tabular-nums text-[#0D0D0D]">{maskSensitiveValue(bank?.pan, 3)}</div></div>
            <div><span className="text-[#6E6E6E]">UAN</span><div className="font-medium tabular-nums text-[#0D0D0D]">{maskSensitiveValue(bank?.uan, 4)}</div></div>
            <div><span className="text-[#6E6E6E]">Paid Days</span><div className="font-medium tabular-nums text-[#0D0D0D]">{line.paidDays}</div></div>
            <div><span className="text-[#6E6E6E]">LOP Days</span><div className="font-medium tabular-nums text-[#0D0D0D]">{line.lopDays}</div></div>
          </div>

          {/* Earnings vs Deductions */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#EDEDED] pt-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 border-b border-[#EDEDED] pb-1 font-semibold text-[#0D0D0D]">
                Earnings
              </div>
              <div className="space-y-1.5">
                {Object.entries(line.earnings).map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-[#525252]">{k}</span>
                    <span className="tabular-nums text-[#0D0D0D]">{formatINR(v)}</span>
                  </div>
                ))}
                {line.reimbursementTotal > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#525252]">Reimbursements</span>
                    <span className="tabular-nums text-[#0D0D0D]">{formatINR(line.reimbursementTotal)}</span>
                  </div>
                )}
              </div>
              <div className="mt-2 flex justify-between border-t border-[#EDEDED] pt-1.5 font-semibold text-[#0D0D0D]">
                <span>Gross Earnings</span>
                <span className="tabular-nums">{formatINR(line.grossPay)}</span>
              </div>
            </div>

            <div>
              <div className="mb-2 border-b border-[#EDEDED] pb-1 font-semibold text-[#0D0D0D]">
                Deductions
              </div>
              <div className="space-y-1.5">
                {Object.entries(line.deductions).map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-[#525252]">{k}</span>
                    <span className="tabular-nums text-[#0D0D0D]">−{formatINR(v)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex justify-between border-t border-[#EDEDED] pt-1.5 font-semibold text-[#0D0D0D]">
                <span>Total Deductions</span>
                <span className="tabular-nums">−{formatINR(line.totalDeductions)}</span>
              </div>
            </div>
          </div>

          {/* Net Pay Box */}
          <div className="mt-5 rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-[#0D0D0D]">Net Payable</span>
              <span className="text-[22px] font-bold tabular-nums text-[#0D0D0D]">
                {formatINR(line.netPay)}
              </span>
            </div>
            <div className="mt-1 text-[11px] text-[#525252]">
              {amountToIndianWords(line.netPay)}
            </div>
          </div>

          {/* Employer Contributions Footnote */}
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-[10px] text-[#8E8E8E]">
            <span>
              Employer Contributions (indicative):{' '}
              {Object.entries(line.employerContributions)
                .map(([k, v]) => `${k} ${formatINR(v)}`)
                .join(' · ') || 'None'}
            </span>
            <span>System-generated payslip · Demo</span>
          </div>
        </div>
      </div>
    </div>
  )
}
