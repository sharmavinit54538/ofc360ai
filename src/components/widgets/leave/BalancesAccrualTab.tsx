import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { applyMonthlyAccrual, computeCompOffExpiry } from '../../../lib/leaveEngine'

export default function BalancesAccrualTab() {
  const {
    role,
    currentUser,
    leavePolicies,
    leaveLedger,
    runMonthlyLeaveAccrual,
    submitCompOffClaim,
    getEmployeeById,
  } = useHarchiq()

  const [workedDate, setWorkedDate] = useState('2026-12-27')
  const [reason, setReason] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const visibleLedger = leaveLedger.filter((l) =>
    role === 'hr-admin' || role === 'executive' ? true : l.employeeId === currentUser.id
  )

  const handleCompOff = (e: FormEvent) => {
    e.preventDefault()
    if (!reason.trim()) return
    const expiry = computeCompOffExpiry(workedDate, 60)
    submitCompOffClaim(workedDate, reason, expiry)
    setReason('')
    setNotice(`Comp-Off claim submitted (expires ${expiry}).`)
    setTimeout(() => setNotice(null), 2600)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-[#6E6E6E]">
          {visibleLedger.length} ledger transactions
        </span>
        {role === 'hr-admin' && (
          <button
            type="button"
            onClick={() => {
              const entries = applyMonthlyAccrual(leavePolicies)
              runMonthlyLeaveAccrual(entries)
              setNotice('Monthly accrual credited to all active employees.')
              setTimeout(() => setNotice(null), 2600)
            }}
            className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[11.5px] font-medium text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Run Monthly Accrual
          </button>
        )}
      </div>

      {notice && (
        <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
          {notice}
        </div>
      )}

      {/* Claim Comp-Off */}
      <form onSubmit={handleCompOff} className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
        <span className="text-[12px] font-semibold text-[#0D0D0D]">Claim Comp-Off:</span>
        <input type="date" value={workedDate} onChange={(e) => setWorkedDate(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]" />
        <input required placeholder="Weekend/holiday work summary..." value={reason} onChange={(e) => setReason(e.target.value)} className="min-w-[180px] flex-1 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]" />
        <button type="submit" className="rounded-full bg-[#0D0D0D] px-3.5 py-1.5 text-[11.5px] font-medium text-white">Submit Claim</button>
      </form>

      {/* Ledger Table */}
      <div className="space-y-2">
        {visibleLedger.slice(0, 12).map((row) => (
          <div key={row.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-[12px]">
            <div>
              <span className="font-medium text-[#0D0D0D]">{getEmployeeById(row.employeeId)?.name ?? row.employeeId}</span>
              <span className="ml-2 rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px]">{row.policyCode} · {row.kind}</span>
              <div className="text-[11px] text-[#6E6E6E]">{row.note} · {row.date}</div>
            </div>
            <span className={`font-semibold tabular-nums ${row.daysDelta >= 0 ? 'text-[#15803D]' : 'text-[#DC2626]'}`}>
              {row.daysDelta >= 0 ? `+${row.daysDelta}` : row.daysDelta}d
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
