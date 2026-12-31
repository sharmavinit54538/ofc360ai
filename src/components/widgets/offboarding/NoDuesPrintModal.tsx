import { Printer, X } from 'lucide-react'
import type { ClearanceTask, Employee, ExitCase } from '../../../types/hrms'

interface NoDuesPrintModalProps {
  exitCase: ExitCase
  employee: Employee
  tasks: ClearanceTask[]
  onClose: () => void
}

export default function NoDuesPrintModal({
  exitCase,
  employee,
  tasks,
  onClose,
}: NoDuesPrintModalProps) {
  const handlePrint = () => {
    document.body.classList.add('printing-no-dues')
    window.print()
    setTimeout(() => document.body.classList.remove('printing-no-dues'), 600)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-[680px] space-y-3 overflow-y-auto rounded-2xl bg-[#F4F4F4] p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold text-[#0D0D0D]">
            No-Dues Clearance Certificate
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white"
            >
              <Printer className="h-3 w-3" /> Print / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-white p-1.5 text-[#525252]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Sheet — strictly excludes confidential notes & rehireEligible */}
        <div
          id="printable-no-dues"
          className="space-y-4 rounded-xl border border-[#E5E5E5] bg-white p-7 text-[#0D0D0D]"
        >
          <div className="flex items-start justify-between border-b border-[#E5E5E5] pb-3">
            <div>
              <h2 className="text-[18px] font-bold tracking-tight">Ofc360</h2>
              <p className="text-[11px] text-[#6E6E6E]">Jaipur, Rajasthan, India</p>
            </div>
            <div className="text-right text-[11px] text-[#525252]">
              <div className="font-semibold text-[#0D0D0D]">NO-DUES CLEARANCE</div>
              <div className="font-mono">{exitCase.id}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-lg bg-[#FAFAFA] p-3 text-[11.5px]">
            <div><strong>Employee:</strong> {employee.name} ({employee.id})</div>
            <div><strong>Department:</strong> {employee.department}</div>
            <div><strong>Designation:</strong> {employee.designation}</div>
            <div><strong>Last Working Day:</strong> {exitCase.approvedLastWorkingDay ?? exitCase.proposedLastWorkingDay}</div>
          </div>

          <table className="w-full border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#E5E5E5] bg-[#FAFAFA] text-[#525252]">
                <th className="px-2.5 py-2 font-medium">Department</th>
                <th className="px-2.5 py-2 font-medium">Clearance Item</th>
                <th className="px-2.5 py-2 font-medium">Status</th>
                <th className="px-2.5 py-2 font-medium">Signed Off</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDEDED]">
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td className="px-2.5 py-2 text-[#525252]">{t.department}</td>
                  <td className="px-2.5 py-2 text-[#0D0D0D]">{t.title}</td>
                  <td className="px-2.5 py-2 font-medium">{t.status}</td>
                  <td className="px-2.5 py-2 text-[#6E6E6E]">
                    {t.completedAt ? `${t.completedByRole} · ${t.completedAt}` : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="grid grid-cols-2 gap-8 pt-10 text-[11px] text-[#525252]">
            <div className="border-t border-dashed border-[#A3A3A3] pt-1.5">
              Employee Signature
            </div>
            <div className="border-t border-dashed border-[#A3A3A3] pt-1.5 text-right">
              Authorized HR Signatory
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
