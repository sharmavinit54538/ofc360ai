import { Check, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { ROSTER_DATES_SEED } from '../../../data/shiftSeedData'

export default function ShiftSwapsTab() {
  const {
    role,
    currentUser,
    employees,
    shiftSwaps,
    requestShiftSwap,
    updateShiftSwapStatus,
    getEmployeeById,
  } = useHarchiq()

  const [peerId, setPeerId] = useState(employees.find((e) => e.id !== currentUser.id)?.id ?? '')
  const [date, setDate] = useState(ROSTER_DATES_SEED[3])
  const [reason, setReason] = useState('')

  const handleRequest = (e: FormEvent) => {
    e.preventDefault()
    if (!reason.trim()) return
    requestShiftSwap({
      requesterEmployeeId: currentUser.id,
      peerEmployeeId: peerId,
      date,
      requesterShiftId: 'SH-GEN',
      peerShiftId: 'SH-MORN',
      reason: reason.trim(),
    })
    setReason('')
  }

  return (
    <div className="space-y-4 p-4">
      <form onSubmit={handleRequest} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
        <div className="text-[13px] font-semibold text-[#0D0D0D]">Request Shift Swap</div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <select value={peerId} onChange={(e) => setPeerId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
            {employees.filter((e) => e.id !== currentUser.id).map((e) => (
              <option key={e.id} value={e.id}>Swap with {e.name}</option>
            ))}
          </select>
          <select value={date} onChange={(e) => setDate(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
            {ROSTER_DATES_SEED.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <input required placeholder="Reason..." value={reason} onChange={(e) => setReason(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white">Submit Swap</button>
        </div>
      </form>

      <div className="space-y-2">
        {shiftSwaps.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-[12px]">
            <div>
              <strong>{getEmployeeById(s.requesterEmployeeId)?.name ?? s.requesterEmployeeId}</strong> ↔{' '}
              <strong>{getEmployeeById(s.peerEmployeeId)?.name ?? s.peerEmployeeId}</strong> · {s.date}
              <div className="text-[11px] text-[#6E6E6E]">{s.reason}</div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${s.status === 'Approved' ? 'bg-[#F0FDF4] text-[#15803D]' : s.status === 'Rejected' ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#FFFBEB] text-[#B45309]'}`}>
                {s.status}
              </span>
              {(role === 'manager' || role === 'hr-admin') && s.status === 'Pending Manager' && (
                <>
                  <button type="button" onClick={() => updateShiftSwapStatus(s.id, 'Approved')} className="inline-flex items-center gap-0.5 rounded-full bg-[#15803D] px-2.5 py-1 text-[10.5px] text-white">
                    <Check className="h-3 w-3" /> Approve
                  </button>
                  <button type="button" onClick={() => updateShiftSwapStatus(s.id, 'Rejected')} className="inline-flex items-center gap-0.5 rounded-full border border-[#FEE2E2] px-2.5 py-1 text-[10.5px] text-[#DC2626]">
                    <X className="h-3 w-3" /> Reject
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
