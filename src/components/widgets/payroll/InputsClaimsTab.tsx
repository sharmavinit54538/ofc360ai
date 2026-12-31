import { Check, Download, Plus, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { formatINR, safeExportPayrollCsv } from '../../../lib/payrollEngine'
import type { PayrollInputType, ReimbursementClaim } from '../../../types/hrms'

export default function InputsClaimsTab({ initialSub }: { initialSub?: string }) {
  const {
    role,
    currentUser,
    employees,
    payrollInputs,
    reimbursements,
    addPayrollInput,
    updatePayrollStatus,
    submitReimbursement,
    updateReimbursementStatus,
    getEmployeeById,
  } = useHarchiq()

  const canSeeInputs = role === 'hr-admin' || role === 'executive' || role === 'manager'
  const [sub, setSub] = useState<'variable-inputs' | 'reimbursements'>(
    initialSub === 'reimbursements' || !canSeeInputs ? 'reimbursements' : 'variable-inputs'
  )

  // Add Variable Input form state
  const [addInpOpen, setAddInpOpen] = useState(false)
  const [inpEmpId, setInpEmpId] = useState(employees[0]?.id ?? '')
  const [inpType, setInpType] = useState<PayrollInputType>('Bonus')
  const [inpReason, setInpReason] = useState('')
  const [inpQty, setInpQty] = useState('1 unit')
  const [inpAmt, setInpAmt] = useState('')

  // Submit Reimbursement form state
  const [addClaimOpen, setAddClaimOpen] = useState(false)
  const [claimCat, setClaimCat] = useState<ReimbursementClaim['category']>('Travel')
  const [claimDate, setClaimDate] = useState(new Date().toISOString().slice(0, 10))
  const [claimAmt, setClaimAmt] = useState('')
  const [claimDesc, setClaimDesc] = useState('')
  const [claimFile, setClaimFile] = useState('')

  const handleAddInput = (e: FormEvent) => {
    e.preventDefault()
    if (!inpReason.trim() || !inpAmt) return
    addPayrollInput({
      employeeId: inpEmpId,
      type: inpType,
      reason: inpReason,
      quantity: inpQty,
      amount: Number(inpAmt) || 0,
    })
    setInpReason(''); setInpAmt(''); setAddInpOpen(false)
  }

  const handleAddClaim = (e: FormEvent) => {
    e.preventDefault()
    if (!claimAmt || !claimDesc.trim()) return
    submitReimbursement({
      employeeId: currentUser.id,
      category: claimCat,
      expenseDate: claimDate,
      amountINR: Number(claimAmt) || 0,
      description: claimDesc,
      receiptFileName: claimFile || undefined,
    })
    setClaimAmt(''); setClaimDesc(''); setClaimFile(''); setAddClaimOpen(false)
  }

  const visibleClaims = reimbursements.filter((c) => {
    if (role === 'hr-admin' || role === 'executive') return true
    if (role === 'manager') {
      const reportIds = new Set(employees.filter((e) => e.managerId === currentUser.id).map((e) => e.id))
      return reportIds.has(c.employeeId) || c.employeeId === currentUser.id
    }
    return c.employeeId === currentUser.id
  })

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-full bg-[#F4F4F4] p-0.5">
          {canSeeInputs && (
            <button
              type="button"
              onClick={() => setSub('variable-inputs')}
              className={`rounded-full px-3 py-1 text-[11px] font-medium ${
                sub === 'variable-inputs' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
              }`}
            >
              #13 Variable Inputs
            </button>
          )}
          <button
            type="button"
            onClick={() => setSub('reimbursements')}
            className={`rounded-full px-3 py-1 text-[11px] font-medium ${
              sub === 'reimbursements' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
            }`}
          >
            #12 Reimbursements
          </button>
        </div>

        {sub === 'variable-inputs' && canSeeInputs ? (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() =>
                safeExportPayrollCsv(
                  'variable-inputs.csv',
                  ['ID', 'Employee', 'Type', 'Reason', 'Amount', 'Status', 'Date'],
                  payrollInputs.map((p) => ({
                    ID: p.id,
                    Employee: getEmployeeById(p.employeeId)?.name ?? p.employeeId,
                    Type: p.type,
                    Reason: p.reason,
                    Amount: p.amount,
                    Status: p.status,
                    Date: p.date,
                  }))
                )
              }
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1 text-[11px] font-medium"
            >
              <Download className="h-3 w-3" /> CSV
            </button>
            <button
              type="button"
              onClick={() => setAddInpOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Input
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAddClaimOpen((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Submit Claim
          </button>
        )}
      </div>

      {/* Add Variable Input Inline Form */}
      {sub === 'variable-inputs' && addInpOpen && (
        <form onSubmit={handleAddInput} className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3.5 sm:grid-cols-3">
          <select value={inpEmpId} onChange={(e) => setInpEmpId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
            {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <select value={inpType} onChange={(e) => setInpType(e.target.value as PayrollInputType)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
            {(['Bonus', 'Overtime', 'Incentive', 'Arrears', 'LOP Adj', 'Deduction', 'Reimbursement'] as PayrollInputType[]).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <input type="number" required value={inpAmt} onChange={(e) => setInpAmt(e.target.value)} placeholder="Amount ₹" className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]" />
          <input type="text" required value={inpReason} onChange={(e) => setInpReason(e.target.value)} placeholder="Reason..." className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px] sm:col-span-2" />
          <div className="flex gap-1.5">
            <input type="text" value={inpQty} onChange={(e) => setInpQty(e.target.value)} placeholder="Qty" className="w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]" />
            <button type="submit" className="shrink-0 rounded-full bg-[#171717] px-4 py-1.5 text-[11px] font-medium text-white">Save</button>
          </div>
        </form>
      )}

      {/* Variable Inputs Table */}
      {sub === 'variable-inputs' && canSeeInputs && (
        <div className="overflow-x-auto rounded-xl border border-[#EDEDED]">
          <table className="w-full min-w-[640px] border-collapse text-left text-[12px]">
            <thead className="border-b border-[#EDEDED] bg-[#FAFAFA] text-[11px] font-medium text-[#6E6E6E]">
              <tr>
                <th className="px-3.5 py-2.5">Employee</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Reason</th>
                <th className="px-3 py-2.5 text-right">Amount</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3.5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F4]">
              {payrollInputs.map((item) => (
                <tr key={item.id}>
                  <td className="px-3.5 py-2.5">
                    <div className="font-medium text-[#0D0D0D]">{getEmployeeById(item.employeeId)?.name ?? item.employeeId}</div>
                    <div className="text-[11px] text-[#6E6E6E]">{item.date}</div>
                  </td>
                  <td className="px-3 py-2.5"><span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[11px]">{item.type}</span></td>
                  <td className="px-3 py-2.5 text-[#525252]">{item.reason} <span className="text-[#8E8E8E]">({item.quantity})</span></td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums">
                    {item.type === 'Deduction' || item.type === 'LOP Adj' ? '−' : ''}{formatINR(item.amount)}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${item.status === 'Approved' ? 'bg-[#F0FDF4] text-[#15803D]' : item.status === 'Rejected' ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#FFFBEB] text-[#B45309]'}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    {item.status === 'Pending' ? (
                      <div className="inline-flex gap-1">
                        <button type="button" onClick={() => updatePayrollStatus(item.id, 'Approved')} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#15803D] hover:bg-[#F0FDF4]"><Check className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => updatePayrollStatus(item.id, 'Rejected')} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#DC2626] hover:bg-[#FEF2F2]"><X className="h-3.5 w-3.5" /></button>
                      </div>
                    ) : <span className="text-[11px] text-[#8E8E8E]">Done</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Submit Reimbursement Form */}
      {sub === 'reimbursements' && addClaimOpen && (
        <form onSubmit={handleAddClaim} className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3.5 sm:grid-cols-2">
          <select value={claimCat} onChange={(e) => setClaimCat(e.target.value as ReimbursementClaim['category'])} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
            {['Travel', 'Fuel / Conveyance', 'Meals', 'Internet / Phone', 'Office Supplies', 'Medical / Other'].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="date" value={claimDate} onChange={(e) => setClaimDate(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]" />
          <input type="number" required value={claimAmt} onChange={(e) => setClaimAmt(e.target.value)} placeholder="Amount ₹" className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]" />
          <input type="text" value={claimFile} onChange={(e) => setClaimFile(e.target.value)} placeholder="Receipt filename (demo metadata)" className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]" />
          <input type="text" required value={claimDesc} onChange={(e) => setClaimDesc(e.target.value)} placeholder="Expense description..." className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px] sm:col-span-2" />
          <div className="flex items-center justify-between sm:col-span-2">
            <span className="text-[10px] text-[#8E8E8E]">Demo metadata — connect secure storage in production</span>
            <button type="submit" className="rounded-full bg-[#171717] px-4 py-1.5 text-[11px] font-medium text-white">Submit Claim</button>
          </div>
        </form>
      )}

      {/* Reimbursements List */}
      {sub === 'reimbursements' && (
        <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
          {visibleClaims.map((c) => {
            const canApprove =
              (role === 'manager' && c.status === 'Pending Manager') ||
              (role === 'hr-admin' && (c.status === 'Pending HR' || c.status === 'Pending Manager'))
            return (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 p-3.5 text-[12px]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[#0D0D0D]">{getEmployeeById(c.employeeId)?.name ?? c.employeeId}</span>
                    <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px]">{c.category}</span>
                    <span className="text-[11px] text-[#6E6E6E]">{c.expenseDate}</span>
                  </div>
                  <div className="text-[11px] text-[#525252]">{c.description}</div>
                  {c.receiptFileName && <div className="text-[10px] text-[#8E8E8E]">📎 {c.receiptFileName}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold tabular-nums">{formatINR(c.amountINR)}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${c.status === 'Approved' || c.status === 'Paid' ? 'bg-[#F0FDF4] text-[#15803D]' : c.status === 'Rejected' ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#FFFBEB] text-[#B45309]'}`}>
                    {c.status}
                  </span>
                  {canApprove && (
                    <>
                      <button type="button" onClick={() => updateReimbursementStatus(c.id, role === 'manager' ? 'Pending HR' : 'Approved')} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#15803D] hover:bg-[#F0FDF4]"><Check className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => updateReimbursementStatus(c.id, 'Rejected')} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#DC2626] hover:bg-[#FEF2F2]"><X className="h-3.5 w-3.5" /></button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
