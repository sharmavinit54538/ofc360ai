import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'

export default function PoliciesHolidaysTab() {
  const { role, leavePolicies, holidays, updateLeavePolicy, addHoliday } = useHarchiq()
  const editable = role === 'hr-admin'

  const [hName, setHName] = useState('')
  const [hDate, setHDate] = useState('2027-04-14')
  const [hBranch, setHBranch] = useState<'All' | 'Jaipur HQ' | 'Bengaluru Hub'>('All')

  const handleAddHoliday = (e: FormEvent) => {
    e.preventDefault()
    if (!hName.trim()) return
    addHoliday({ name: hName.trim(), date: hDate, branch: hBranch, restricted: false })
    setHName('')
  }

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[11.5px] text-[#B45309]">
        Verify state-specific Shops &amp; Establishments leave rules, maternity/paternity entitlements &amp; encashment norms with legal counsel before live use.
      </div>

      {/* Policies */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {leavePolicies.map((p) => (
          <div key={p.id} className="space-y-2 rounded-2xl border border-[#E5E5E5] bg-white p-4 text-[12px]">
            <div className="flex items-center justify-between">
              <div className="font-semibold text-[#0D0D0D]">{p.name} ({p.code})</div>
              <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px]">{p.accrualCadence}</span>
            </div>
            <div className="text-[11px] text-[#6E6E6E]">
              Quota: {p.annualQuota}/yr · Carry Fwd Cap: {p.carryForwardCap} · Max Consecutive: {p.maxConsecutiveDays}d
            </div>
            <label className="flex items-center gap-2 text-[11.5px] text-[#404040]">
              <input
                type="checkbox"
                disabled={!editable}
                checked={p.sandwichRuleEnabled}
                onChange={(e) => updateLeavePolicy(p.id, { sandwichRuleEnabled: e.target.checked })}
                className="accent-[#0D0D0D]"
              />
              Sandwich Rule enabled
            </label>
          </div>
        ))}
      </div>

      {/* Holiday Calendar */}
      <div className="space-y-2.5 border-t border-[#EDEDED] pt-3">
        <div className="text-[13px] font-semibold text-[#0D0D0D]">2027 Branch Holiday Calendar</div>
        {editable && (
          <form onSubmit={handleAddHoliday} className="flex flex-wrap gap-2">
            <input required placeholder="Holiday name" value={hName} onChange={(e) => setHName(e.target.value)} className="min-w-[160px] flex-1 rounded-lg border border-[#E5E5E5] px-3 py-1.5 text-base sm:text-[12px]" />
            <input type="date" value={hDate} onChange={(e) => setHDate(e.target.value)} className="rounded-lg border border-[#E5E5E5] px-2.5 py-1.5 text-base sm:text-[12px]" />
            <select value={hBranch} onChange={(e) => setHBranch(e.target.value as typeof hBranch)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              <option value="All">All Branches</option>
              <option value="Jaipur HQ">Jaipur HQ</option>
              <option value="Bengaluru Hub">Bengaluru Hub</option>
            </select>
            <button type="submit" className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3.5 py-1.5 text-[11.5px] font-medium text-white">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        )}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {holidays.map((h) => (
            <div key={h.id} className="flex items-center justify-between rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3 py-2 text-[11.5px]">
              <div>
                <div className="font-medium text-[#0D0D0D]">{h.name}</div>
                <div className="text-[10.5px] text-[#6E6E6E]">{h.branch}{h.restricted ? ' · Optional' : ''}</div>
              </div>
              <span className="font-mono text-[10.5px] text-[#525252]">{h.date}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
