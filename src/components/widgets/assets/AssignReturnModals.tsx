import { Printer, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { ASSET_ACCESSORIES, ASSET_CATEGORIES } from '../../../lib/assetUtils'
import type {
  AssetAccessory,
  AssetCategory,
  AssetCondition,
  AssetItem,
  AssetRequestType,
} from '../../../types/hrms'

/* 1. ASSIGN / HANDOVER MODAL */
export function AssignAssetModal({
  asset,
  preselectedEmployeeId,
  onClose,
  onAssigned,
}: {
  asset: AssetItem
  preselectedEmployeeId?: string
  onClose: () => void
  onAssigned?: (empId: string) => void
}) {
  const { employees, assignAsset } = useHarchiq()
  const [employeeId, setEmployeeId] = useState(
    preselectedEmployeeId || employees.find((e) => e.status === 'Active')?.id || employees[0]?.id || ''
  )
  const [condition, setCondition] = useState<AssetCondition>(asset.condition)
  const [accessories, setAccessories] = useState<AssetAccessory[]>(asset.accessoriesIncluded)
  const [note, setNote] = useState('')

  const toggle = (acc: AssetAccessory) =>
    setAccessories((prev) => (prev.includes(acc) ? prev.filter((a) => a !== acc) : [...prev, acc]))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!employeeId) return
    assignAsset(asset.id, employeeId, accessories, condition, note)
    onAssigned?.(employeeId)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={onClose}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0D0D0D]">Assign / Handover Asset</h3>
            <p className="text-[11px] text-[#6E6E6E]">{asset.id} · {asset.name}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-[#6E6E6E] hover:bg-[#F4F4F4]"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-[11px] font-medium text-[#525252]">Assign to Employee</label>
            <select value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[13px]">
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.name} ({e.department})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#525252]">Handover Condition</label>
            <select value={condition} onChange={(e) => setCondition(e.target.value as AssetCondition)} className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[13px]">
              <option value="New">New</option>
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#525252]">Included Accessories</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {ASSET_ACCESSORIES.map((acc) => (
                <button
                  key={acc}
                  type="button"
                  onClick={() => toggle(acc)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                    accessories.includes(acc) ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E5E5E5] text-[#525252]'
                  }`}
                >
                  {acc}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#525252]">Handover Note</label>
            <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional courier / desk note" className="mt-1 w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[13px]" />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-full border border-[#E5E5E5] px-4 py-2 text-[12px] font-medium">Cancel</button>
          <button type="submit" className="rounded-full bg-[#1A63DB] px-5 py-2 text-[12px] font-medium text-white hover:bg-[#1554BE]">Confirm Handover</button>
        </div>
      </form>
    </div>
  )
}

/* 2. RETURN ASSET MODAL */
export function ReturnAssetModal({ asset, onClose }: { asset: AssetItem; onClose: () => void }) {
  const { returnAsset } = useHarchiq()
  const [nextStatus, setNextStatus] = useState<'In Stock' | 'In Repair' | 'Retired'>('In Stock')
  const [condition, setCondition] = useState<AssetCondition>(asset.condition)
  const [returnedAcc, setReturnedAcc] = useState<AssetAccessory[]>(asset.accessoriesIncluded)
  const [damageFlag, setDamageFlag] = useState(false)
  const [note, setNote] = useState('')

  const missing = asset.accessoriesIncluded.filter((a) => !returnedAcc.includes(a))
  const toggle = (acc: AssetAccessory) =>
    setReturnedAcc((prev) => (prev.includes(acc) ? prev.filter((a) => a !== acc) : [...prev, acc]))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    returnAsset(
      asset.id,
      nextStatus,
      condition,
      returnedAcc,
      damageFlag,
      missing.length > 0 ? `${note} (Missing: ${missing.join(', ')})`.trim() : note
    )
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-[460px] rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0D0D0D]">Process Asset Return</h3>
            <p className="text-[11px] text-[#6E6E6E]">{asset.id} · {asset.name}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-[#6E6E6E] hover:bg-[#F4F4F4]"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-4 space-y-3 text-[12px]">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#525252]">Return Condition</label>
              <select value={condition} onChange={(e) => setCondition(e.target.value as AssetCondition)} className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Damaged">Damaged</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#525252]">Next Status</label>
              <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as 'In Stock' | 'In Repair' | 'Retired')} className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
                <option value="In Stock">In Stock</option>
                <option value="In Repair">In Repair</option>
                <option value="Retired">Retired</option>
              </select>
            </div>
          </div>

          {asset.accessoriesIncluded.length > 0 && (
            <div>
              <label className="block text-[11px] font-medium text-[#525252]">Accessories Returned</label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {asset.accessoriesIncluded.map((acc) => (
                  <button
                    key={acc}
                    type="button"
                    onClick={() => toggle(acc)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                      returnedAcc.includes(acc) ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]' : 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]'
                    }`}
                  >
                    {returnedAcc.includes(acc) ? '✓ ' : 'Missing: '}
                    {acc}
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="flex items-start gap-2 rounded-xl border border-[#FEF3C7] bg-[#FFFBEB] p-2.5 text-[11px] text-[#92400E]">
            <input type="checkbox" checked={damageFlag} onChange={(e) => setDamageFlag(e.target.checked)} className="mt-0.5 accent-[#171717]" />
            <span>Flag for HR Damage Review (creates review note only — never auto-deducts salary)</span>
          </label>

          <input type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Return note or damage details..." className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-full border border-[#E5E5E5] px-4 py-2 text-[12px] font-medium">Cancel</button>
          <button type="submit" className="rounded-full bg-[#171717] px-5 py-2 text-[12px] font-medium text-white hover:opacity-90">Complete Return</button>
        </div>
      </form>
    </div>
  )
}

/* 3. REPORT ISSUE / REPAIR MODAL */
export function ReportIssueModal({ asset, onClose }: { asset: AssetItem; onClose: () => void }) {
  const { currentUser, createMaintenanceTicket } = useHarchiq()
  const [issueSummary, setIssueSummary] = useState('')
  const [vendorName, setVendorName] = useState('Authorized Service Center')
  const [estimatedCostINR, setEstimatedCostINR] = useState('0')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!issueSummary.trim()) return
    const retDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)
    createMaintenanceTicket({
      assetId: asset.id,
      reportedByEmployeeId: currentUser.id,
      issueSummary,
      vendorName,
      estimatedCostINR: Number(estimatedCostINR) || 0,
      expectedReturnDate: retDate,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-[420px] rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3">
          <h3 className="text-[15px] font-semibold text-[#0D0D0D]">Report Issue · {asset.id}</h3>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-[#6E6E6E] hover:bg-[#F4F4F4]"><X className="h-4 w-4" /></button>
        </div>
        <div className="mt-4 space-y-3">
          <textarea rows={3} required value={issueSummary} onChange={(e) => setIssueSummary(e.target.value)} placeholder="Describe the hardware issue or damage..." className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[13px]" />
          <div className="grid grid-cols-2 gap-3">
            <input type="text" value={vendorName} onChange={(e) => setVendorName(e.target.value)} placeholder="Service vendor" className="rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
            <input type="number" value={estimatedCostINR} onChange={(e) => setEstimatedCostINR(e.target.value)} placeholder="Est. cost ₹" className="rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-full border border-[#E5E5E5] px-4 py-2 text-[12px] font-medium">Cancel</button>
          <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white">Open Ticket</button>
        </div>
      </form>
    </div>
  )
}

/* 4. REQUEST EQUIPMENT MODAL */
export function RequestAssetModal({ onClose }: { onClose: () => void }) {
  const { currentUser, createAssetRequest } = useHarchiq()
  const [type, setType] = useState<AssetRequestType>('New Asset')
  const [category, setCategory] = useState<AssetCategory>('Peripheral')
  const [itemLabel, setItemLabel] = useState('')
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium')
  const [reason, setReason] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!itemLabel.trim()) return
    createAssetRequest({
      employeeId: currentUser.id,
      type,
      category,
      itemLabel,
      priority,
      reason: reason || 'Workstation requirement',
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-[440px] rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3">
          <h3 className="text-[15px] font-semibold text-[#0D0D0D]">Request Equipment</h3>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-[#6E6E6E] hover:bg-[#F4F4F4]"><X className="h-4 w-4" /></button>
        </div>
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <select value={type} onChange={(e) => setType(e.target.value as AssetRequestType)} className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]">
              <option value="New Asset">New Asset</option>
              <option value="Replacement">Replacement</option>
              <option value="Accessory">Accessory</option>
              <option value="Software License">Software License</option>
            </select>
            <select value={category} onChange={(e) => setCategory(e.target.value as AssetCategory)} className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]">
              {ASSET_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <input type="text" required value={itemLabel} onChange={(e) => setItemLabel(e.target.value)} placeholder="Item needed (e.g., Wireless Mouse, 27in Monitor)" className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[13px]" />
          <div className="grid grid-cols-3 gap-1.5">
            {(['Low', 'Medium', 'High'] as const).map((p) => (
              <button key={p} type="button" onClick={() => setPriority(p)} className={`rounded-full border py-1.5 text-[11px] font-medium ${priority === p ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E5E5E5] text-[#525252]'}`}>
                {p} Priority
              </button>
            ))}
          </div>
          <input type="text" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason..." className="w-full rounded-xl border border-[#E5E5E5] px-3 py-2 text-base sm:text-[13px]" />
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-full border border-[#E5E5E5] px-4 py-2 text-[12px] font-medium">Cancel</button>
          <button type="submit" className="rounded-full bg-[#1A63DB] px-5 py-2 text-[12px] font-medium text-white">Submit Request</button>
        </div>
      </form>
    </div>
  )
}

/* 5. PRINTABLE ASSET TAG STICKER MODAL */
export function PrintTagModal({ asset, onClose }: { asset: AssetItem; onClose: () => void }) {
  const handlePrint = () => {
    document.body.classList.add('printing-asset-tag')
    window.print()
    setTimeout(() => document.body.classList.remove('printing-asset-tag'), 300)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[380px] rounded-2xl bg-white p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">Printable Asset Tag</h3>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-[#6E6E6E] hover:bg-[#F4F4F4]"><X className="h-4 w-4" /></button>
        </div>

        {/* Sticker Preview */}
        <div id="asset-tag-sticker" className="rounded-xl border-2 border-[#0D0D0D] bg-white p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#525252]">
                Harchiq · {asset.branch}
              </div>
              <div className="mt-1 text-[18px] font-bold tabular-nums tracking-[-0.02em] text-[#0D0D0D]">
                {asset.id}
              </div>
              <div className="mt-1 text-[12px] font-medium text-[#0D0D0D]">
                {asset.brand} {asset.model}
              </div>
              <div className="text-[11px] tabular-nums text-[#6E6E6E]">S/N: {asset.serialNumber}</div>
            </div>
            {/* Clean monochrome SVG tag emblem */}
            <svg width="46" height="46" viewBox="0 0 46 46" className="shrink-0 text-[#0D0D0D]" aria-hidden="true">
              <rect x="2" y="2" width="16" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="3" />
              <rect x="7" y="7" width="6" height="6" fill="currentColor" />
              <rect x="28" y="2" width="16" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="3" />
              <rect x="33" y="7" width="6" height="6" fill="currentColor" />
              <rect x="2" y="28" width="16" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="3" />
              <rect x="7" y="33" width="6" height="6" fill="currentColor" />
              <rect x="28" y="28" width="6" height="6" fill="currentColor" />
              <rect x="38" y="28" width="6" height="6" fill="currentColor" />
              <rect x="28" y="38" width="16" height="6" fill="currentColor" />
            </svg>
          </div>
          <div className="mt-3 border-t border-[#E5E5E5] pt-2 text-[10px] font-medium text-[#525252]">
            Company Property — Return to IT · Live QR connects when hosted
          </div>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="mt-4 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#262626]"
        >
          <Printer className="h-4 w-4" />
          Print Sticker
        </button>
      </div>
    </div>
  )
}
