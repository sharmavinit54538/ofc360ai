import { Check, Pencil, Printer, RotateCcw, UserPlus, Wrench } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatINR, useHarchiq } from '../../../data/harchiqStore'
import { daysUntilDate, estimateBookValueINR } from '../../../lib/assetUtils'
import type { AssetItem } from '../../../types/hrms'
import AssetFormModal from './AssetFormModal'
import {
  AssignAssetModal,
  PrintTagModal,
  ReportIssueModal,
  ReturnAssetModal,
} from './AssignReturnModals'

interface InventoryTabProps {
  preselectedEmployeeId?: string
  onRunPrompt: (prompt: string) => void
}

export default function InventoryTab({ preselectedEmployeeId, onRunPrompt }: InventoryTabProps) {
  const {
    role,
    currentUser,
    employees,
    assets,
    assetHistory,
    getEmployeeById,
    markAssetVerified,
    changeAssetTerminalStatus,
  } = useHarchiq()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [editAsset, setEditAsset] = useState<AssetItem | null>(null)
  const [assigningAsset, setAssigningAsset] = useState<AssetItem | null>(null)
  const [returningAsset, setReturningAsset] = useState<AssetItem | null>(null)
  const [repairAsset, setRepairAsset] = useState<AssetItem | null>(null)
  const [printAsset, setPrintAsset] = useState<AssetItem | null>(null)
  const [retireReason, setRetireReason] = useState('')
  const [retireMode, setRetireMode] = useState<'Lost / Stolen' | 'Retired' | null>(null)

  const canManage = role === 'it-admin'
  const canViewCost = role === 'it-admin' || role === 'hr-admin' || role === 'executive'

  const filtered = useMemo(() => {
    if (role === 'manager') {
      const teamIds = new Set(employees.filter((e) => e.managerId === currentUser.id).map((e) => e.id))
      teamIds.add(currentUser.id)
      return assets.filter((a) => a.assignedToEmployeeId && teamIds.has(a.assignedToEmployeeId))
    }
    return assets
  }, [assets, role, employees, currentUser.id])

  const selected = assets.find((a) => a.id === selectedId) ?? null
  const selectedHistory = selected ? assetHistory.filter((h) => h.assetId === selected.id) : []

  const statusTone = (s: AssetItem['status']) =>
    s === 'Assigned'
      ? 'bg-[#EFF6FF] text-[#1D4ED8]'
      : s === 'In Stock'
      ? 'bg-[#F0FDF4] text-[#15803D]'
      : s === 'In Repair'
      ? 'bg-[#FFFBEB] text-[#B45309]'
      : 'bg-[#F4F4F4] text-[#525252]'

  return (
    <div className="p-4">
      {/* Mobile Stacked Cards (<640px) */}
      <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED] sm:hidden">
        {filtered.map((a) => {
          const emp = a.assignedToEmployeeId ? getEmployeeById(a.assignedToEmployeeId) : undefined
          return (
            <button key={a.id} type="button" onClick={() => setSelectedId(selectedId === a.id ? null : a.id)} className="block w-full p-3.5 text-left active:bg-[#FAFAFA]">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] tabular-nums text-[#6E6E6E]">{a.id} · {a.serialNumber}</div>
                  <div className="truncate text-[13px] font-semibold text-[#0D0D0D]">{a.name}</div>
                  <div className="text-[11px] text-[#6E6E6E]">{emp ? emp.name : 'Unassigned'} · {a.branch}</div>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${statusTone(a.status)}`}>{a.status}</span>
              </div>
              {canViewCost && <div className="mt-1.5 text-[11px] font-medium tabular-nums text-[#525252]">{formatINR(a.purchaseCostINR)}</div>}
            </button>
          )
        })}
      </div>

      {/* Desktop Table (>=640px) — ChatGPT clean markdown table */}
      <div className="harchiq-scroll hidden max-h-[380px] overflow-auto sm:block">
        <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
          <thead className="sticky top-0 bg-white text-[12.5px] font-semibold text-[#0D0D0D]">
            <tr className="border-b border-[#E5E5E5]">
              <th className="py-2.5 pr-4 pl-1">Asset ID</th>
              <th className="px-4 py-2.5">Item & Serial</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5">Assigned To</th>
              <th className="px-4 py-2.5">Warranty</th>
              {canViewCost && <th className="py-2.5 pr-1 pl-4 text-right">Value ₹</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0F0]">
            {filtered.map((a) => {
              const emp = a.assignedToEmployeeId ? getEmployeeById(a.assignedToEmployeeId) : undefined
              const wDays = daysUntilDate(a.warrantyExpiry)
              return (
                <tr key={a.id} onClick={() => setSelectedId(selectedId === a.id ? null : a.id)} className={`cursor-pointer transition-colors hover:bg-[#F9F9F8] ${selectedId === a.id ? 'bg-[#F4F4F4]/60' : ''}`}>
                  <td className="whitespace-nowrap py-2.5 pr-4 pl-1 font-medium tabular-nums text-[#0D0D0D]">{a.id}</td>
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-[#0D0D0D]">{a.name}</div>
                    <div className="text-[11.5px] tabular-nums text-[#6E6E6E]">{a.serialNumber}</div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusTone(a.status)}`}>{a.status}</span>
                  </td>
                  <td className="px-4 py-2.5 text-[#525252]">{emp?.name ?? '—'}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-[12px]">
                    <span className={wDays < 0 ? 'text-[#DC2626]' : wDays <= 45 ? 'text-[#B45309]' : 'text-[#6E6E6E]'}>
                      {wDays < 0 ? 'Expired' : wDays <= 45 ? `${wDays}d left` : a.warrantyExpiry}
                    </span>
                  </td>
                  {canViewCost && <td className="whitespace-nowrap py-2.5 pr-1 pl-4 text-right tabular-nums text-[#0D0D0D]">{formatINR(a.purchaseCostINR)}</td>}
                </tr>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-6 text-[13px] text-[#6E6E6E]">No assets added yet.</div>
        )}
      </div>

      {/* Inline Expanded Asset Detail Drawer */}
      {selected && (
        <div className="mt-4 animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-[12px]">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-medium text-[#6E6E6E]">{selected.id} · {selected.category} · {selected.branch}</div>
              <h4 className="text-[15px] font-semibold text-[#0D0D0D]">{selected.name}</h4>
              <p className="text-[#525252]">{selected.specs || `${selected.brand} ${selected.model}`}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {canManage && selected.status === 'In Stock' && (
                <button type="button" onClick={() => setAssigningAsset(selected)} className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1.5 text-[11px] font-medium text-white">
                  <UserPlus className="h-3 w-3" /> Assign
                </button>
              )}
              {canManage && selected.status === 'Assigned' && (
                <button type="button" onClick={() => setReturningAsset(selected)} className="inline-flex items-center gap-1 rounded-full bg-[#171717] px-3 py-1.5 text-[11px] font-medium text-white">
                  <RotateCcw className="h-3 w-3" /> Return
                </button>
              )}
              {canManage && (
                <>
                  <button type="button" onClick={() => setEditAsset(selected)} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-medium">
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                  <button type="button" onClick={() => setRepairAsset(selected)} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-medium">
                    <Wrench className="h-3 w-3" /> Repair
                  </button>
                  <button type="button" onClick={() => markAssetVerified(selected.id)} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-medium">
                    <Check className="h-3 w-3" /> Verify
                  </button>
                </>
              )}
              <button type="button" onClick={() => setPrintAsset(selected)} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-medium">
                <Printer className="h-3 w-3" /> Print Tag
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#EAEAEA] pt-3 sm:grid-cols-4">
            <div><span className="text-[10px] text-[#6E6E6E]">Vendor</span><div className="font-medium text-[#0D0D0D]">{selected.vendor}</div></div>
            <div><span className="text-[10px] text-[#6E6E6E]">Invoice #</span><div className="font-medium text-[#0D0D0D]">{selected.invoiceNumber}</div></div>
            {canViewCost && <div><span className="text-[10px] text-[#6E6E6E]">Est. Book Value</span><div className="font-semibold tabular-nums text-[#0D0D0D]">{formatINR(estimateBookValueINR(selected))}</div></div>}
            <div><span className="text-[10px] text-[#6E6E6E]">Last Audited</span><div className="font-medium text-[#0D0D0D]">{selected.lastAuditedAt ?? '—'}</div></div>
          </div>

          {canManage && selected.status !== 'Retired' && selected.status !== 'Lost / Stolen' && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#EAEAEA] pt-3">
              {retireMode ? (
                <>
                  <input type="text" value={retireReason} onChange={(e) => setRetireReason(e.target.value)} placeholder={`Reason for marking ${retireMode}...`} className="flex-1 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-base sm:text-[11px]" />
                  <button type="button" onClick={() => { if (!retireReason.trim()) return; changeAssetTerminalStatus(selected.id, retireMode, retireReason); setRetireMode(null); setRetireReason('') }} className="rounded-full bg-[#DC2626] px-3 py-1 text-[11px] font-medium text-white">Confirm {retireMode}</button>
                  <button type="button" onClick={() => setRetireMode(null)} className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px]">Cancel</button>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => setRetireMode('Lost / Stolen')} className="text-[11px] font-medium text-[#B45309] hover:underline">Mark Lost / Stolen</button>
                  <span className="text-[#D4D4D4]">·</span>
                  <button type="button" onClick={() => setRetireMode('Retired')} className="text-[11px] font-medium text-[#DC2626] hover:underline">Retire Asset</button>
                </>
              )}
            </div>
          )}

          {selectedHistory.length > 0 && (
            <div className="mt-3 border-t border-[#EAEAEA] pt-3">
              <div className="mb-1.5 text-[11px] font-semibold text-[#525252]">Custody Timeline</div>
              <div className="space-y-1.5">
                {selectedHistory.slice(0, 4).map((h) => (
                  <div key={h.id} className="flex flex-wrap justify-between gap-1 text-[11px]">
                    <span className="text-[#0D0D0D]"><strong>{h.action}</strong> — {h.note}</span>
                    <span className="text-[#8E8E8E]">{h.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {editAsset && <AssetFormModal existingAsset={editAsset} onClose={() => setEditAsset(null)} />}
      {assigningAsset && (
        <AssignAssetModal
          asset={assigningAsset}
          preselectedEmployeeId={preselectedEmployeeId}
          onClose={() => setAssigningAsset(null)}
          onAssigned={(empId) => onRunPrompt(`Search ${empId}`)}
        />
      )}
      {returningAsset && <ReturnAssetModal asset={returningAsset} onClose={() => setReturningAsset(null)} />}
      {repairAsset && <ReportIssueModal asset={repairAsset} onClose={() => setRepairAsset(null)} />}
      {printAsset && <PrintTagModal asset={printAsset} onClose={() => setPrintAsset(null)} />}
    </div>
  )
}
