import { Plus, Users, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { formatINR, useHarchiq } from '../../../data/harchiqStore'
import { daysUntilDate } from '../../../lib/assetUtils'

export default function LicensesTab() {
  const { role, employees, softwareLicenses, addSoftwareLicense, addLicenseSeats, toggleLicenseSeat } = useHarchiq()
  const canManage = role === 'it-admin'
  const [manageId, setManageId] = useState<string | null>(null)
  const [addOpen, setAddOpen] = useState(false)

  const [name, setName] = useState('')
  const [vendor, setVendor] = useState('')
  const [billingCycle, setBillingCycle] = useState<'Monthly' | 'Annual'>('Annual')
  const [costPerSeatINR, setCostPerSeatINR] = useState('1200')
  const [totalSeats, setTotalSeats] = useState('10')
  const [renewalDate, setRenewalDate] = useState('2027-06-30')

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    addSoftwareLicense({
      name: name.trim(),
      vendor: vendor.trim() || 'SaaS Vendor',
      billingCycle,
      costPerSeatINR: Number(costPerSeatINR) || 0,
      totalSeats: Math.max(1, Number(totalSeats) || 1),
      assignedEmployeeIds: [],
      renewalDate,
      ownerTeam: 'Operations',
    })
    setName(''); setVendor(''); setAddOpen(false)
  }

  return (
    <div className="p-4">
      {canManage && (
        <div className="mb-3 flex justify-end">
          <button type="button" onClick={() => setAddOpen(true)} className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#1554BE]">
            <Plus className="h-3.5 w-3.5" /> Add License
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {softwareLicenses.map((lic) => {
          const used = lic.assignedEmployeeIds.length
          const pct = Math.min(100, Math.round((used / Math.max(1, lic.totalSeats)) * 100))
          const rDays = daysUntilDate(lic.renewalDate)
          const annualCost = lic.costPerSeatINR * lic.totalSeats * (lic.billingCycle === 'Monthly' ? 12 : 1)

          return (
            <div key={lic.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4 text-[12px]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-[14px] font-semibold text-[#0D0D0D]">{lic.name}</h4>
                  <div className="text-[11px] text-[#6E6E6E]">{lic.vendor} · {lic.billingCycle}</div>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${rDays <= 30 ? 'bg-[#FFFBEB] text-[#B45309]' : 'bg-[#F4F4F4] text-[#525252]'}`}>
                  {rDays <= 30 ? `Renews in ${rDays}d` : `Renews ${lic.renewalDate}`}
                </span>
              </div>

              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="font-medium text-[#0D0D0D]">{used} / {lic.totalSeats} seats</span>
                  <span className="tabular-nums text-[#6E6E6E]">{formatINR(annualCost)}/yr est.</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4F4F4]">
                  <div className={`h-full rounded-full ${pct >= 90 ? 'bg-[#B45309]' : 'bg-[#171717]'}`} style={{ width: `${pct}%` }} />
                </div>
              </div>

              {canManage && (
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#F4F4F4] pt-2.5">
                  <button type="button" onClick={() => setManageId(manageId === lic.id ? null : lic.id)} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#F4F4F4]">
                    <Users className="h-3 w-3" /> Manage Seats
                  </button>
                  <button type="button" onClick={() => addLicenseSeats(lic.id, 1)} className="rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#F4F4F4]">
                    +1 Seat
                  </button>
                </div>
              )}

              {manageId === lic.id && (
                <div className="harchiq-scroll mt-3 max-h-[150px] space-y-1 overflow-y-auto rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-2">
                  {employees.map((e) => {
                    const assigned = lic.assignedEmployeeIds.includes(e.id)
                    const full = !assigned && lic.assignedEmployeeIds.length >= lic.totalSeats
                    return (
                      <label key={e.id} className={`flex items-center justify-between rounded-lg px-2 py-1 text-[11px] ${full ? 'opacity-45' : 'cursor-pointer hover:bg-white'}`}>
                        <span>{e.name}</span>
                        <input
                          type="checkbox"
                          checked={assigned}
                          disabled={full}
                          onChange={() => toggleLicenseSeat(lic.id, e.id)}
                          className="accent-[#171717]"
                        />
                      </label>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={() => setAddOpen(false)}>
          <form onSubmit={handleAdd} onClick={(e) => e.stopPropagation()} className="w-full max-w-[420px] rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3">
              <h3 className="text-[14px] font-semibold">Add Software License</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="rounded-full p-1 text-[#6E6E6E]"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-3 space-y-2.5">
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Software name (e.g., Linear)" className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[13px]" />
              <input type="text" value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Vendor" className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[13px]" />
              <div className="grid grid-cols-2 gap-2.5">
                <select value={billingCycle} onChange={(e) => setBillingCycle(e.target.value as 'Monthly' | 'Annual')} className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]">
                  <option value="Annual">Annual</option>
                  <option value="Monthly">Monthly</option>
                </select>
                <input type="number" value={totalSeats} onChange={(e) => setTotalSeats(e.target.value)} placeholder="Total seats" className="rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input type="number" value={costPerSeatINR} onChange={(e) => setCostPerSeatINR(e.target.value)} placeholder="Cost/seat ₹" className="rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
                <input type="date" value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} className="rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setAddOpen(false)} className="rounded-full border border-[#E5E5E5] px-4 py-2 text-[12px]">Cancel</button>
              <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white">Save License</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
