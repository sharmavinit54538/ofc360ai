import { AlertCircle, CheckCircle2, Laptop, Plus, Wrench } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { daysUntilDate } from '../../../lib/assetUtils'
import type { AssetItem } from '../../../types/hrms'
import { ReportIssueModal, RequestAssetModal } from './AssignReturnModals'

export default function MyAssetsTab() {
  const { currentUser, assets, acknowledgeAsset } = useHarchiq()
  const myAssets = assets.filter((a) => a.assignedToEmployeeId === currentUser.id)
  const [disputeId, setDisputeId] = useState<string | null>(null)
  const [disputeNote, setDisputeNote] = useState('')
  const [issueAsset, setIssueAsset] = useState<AssetItem | null>(null)
  const [reqOpen, setReqOpen] = useState(false)

  return (
    <div className="space-y-3 p-4">
      {myAssets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D4D4D4] bg-[#FAFAFA] px-5 py-8 text-center">
          <Laptop className="mx-auto h-7 w-7 text-[#8E8E8E]" strokeWidth={1.6} />
          <p className="mt-2 text-[13px] font-medium text-[#0D0D0D]">No assigned devices yet</p>
          <p className="mt-0.5 text-[12px] text-[#6E6E6E]">Need equipment for your role?</p>
          <button
            type="button"
            onClick={() => setReqOpen(true)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#1554BE]"
          >
            <Plus className="h-3.5 w-3.5" />
            Request Equipment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {myAssets.map((a) => {
            const wDays = daysUntilDate(a.warrantyExpiry)
            const warrantyPill =
              wDays < 0
                ? { label: 'Warranty Expired', cls: 'bg-[#FEF2F2] text-[#DC2626]' }
                : wDays <= 45
                ? { label: `Warranty ${wDays}d left`, cls: 'bg-[#FFFBEB] text-[#B45309]' }
                : { label: 'Under Warranty', cls: 'bg-[#F0FDF4] text-[#15803D]' }

            return (
              <div key={a.id} className="flex flex-col rounded-2xl border border-[#E5E5E5] bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-medium tabular-nums text-[#6E6E6E]">{a.id} · {a.category}</div>
                    <h4 className="mt-0.5 text-[14px] font-semibold text-[#0D0D0D]">{a.name}</h4>
                    <div className="text-[11px] text-[#6E6E6E]">
                      {a.brand} {a.model} · S/N: <span className="tabular-nums">{a.serialNumber}</span>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${warrantyPill.cls}`}>
                    {warrantyPill.label}
                  </span>
                </div>

                {a.accessoriesIncluded.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {a.accessoriesIncluded.map((acc) => (
                      <span key={acc} className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] text-[#525252]">
                        {acc}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-2 text-[11px] text-[#6E6E6E]">
                  Handed over: {a.assignedDate ?? '—'} · Condition: {a.condition}
                </div>

                {/* Pending Acknowledgement */}
                {a.ackStatus === 'Pending' && (
                  <div className="mt-3 rounded-xl border border-[#FEF3C7] bg-[#FFFBEB] p-2.5 text-[11px] text-[#92400E]">
                    <div className="flex items-center gap-1.5 font-medium">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Please confirm receipt of this device
                    </div>
                    {disputeId === a.id ? (
                      <div className="mt-2 space-y-2">
                        <input
                          type="text"
                          value={disputeNote}
                          onChange={(e) => setDisputeNote(e.target.value)}
                          placeholder="Describe missing accessory or discrepancy..."
                          className="w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[11px] text-[#0D0D0D]"
                        />
                        <div className="flex gap-1.5">
                          <button type="button" onClick={() => { acknowledgeAsset(a.id, 'Disputed', disputeNote); setDisputeId(null); setDisputeNote('') }} className="rounded-full bg-[#DC2626] px-3 py-1 text-[11px] font-medium text-white">Submit Flag</button>
                          <button type="button" onClick={() => setDisputeId(null)} className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] text-[#0D0D0D]">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button type="button" onClick={() => acknowledgeAsset(a.id, 'Acknowledged')} className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-3 py-1 text-[11px] font-medium text-white">
                          <CheckCircle2 className="h-3 w-3" /> Confirm Receipt
                        </button>
                        <button type="button" onClick={() => setDisputeId(a.id)} className="rounded-full border border-[#FECACA] bg-white px-3 py-1 text-[11px] font-medium text-[#DC2626]">
                          Flag Discrepancy
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap gap-2 border-t border-[#F4F4F4] pt-3">
                  <button
                    type="button"
                    onClick={() => setIssueAsset(a)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E5E5E5] px-3 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
                  >
                    <Wrench className="h-3 w-3" /> Report Issue
                  </button>
                  <button
                    type="button"
                    onClick={() => setReqOpen(true)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E5E5E5] px-3 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
                  >
                    <Plus className="h-3 w-3" /> Request Equipment
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {issueAsset && <ReportIssueModal asset={issueAsset} onClose={() => setIssueAsset(null)} />}
      {reqOpen && <RequestAssetModal onClose={() => setReqOpen(false)} />}
    </div>
  )
}
