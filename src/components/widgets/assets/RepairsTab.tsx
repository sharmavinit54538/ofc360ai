import { useState } from 'react'
import { formatINR, useHarchiq } from '../../../data/harchiqStore'
import type { MaintenanceStatus } from '../../../types/hrms'

const STATUS_OPTS: MaintenanceStatus[] = ['Open', 'Sent to Vendor', 'In Repair', 'Ready', 'Closed']

export default function RepairsTab() {
  const { role, assets, maintenanceTickets, updateMaintenanceStatus, getEmployeeById } = useHarchiq()
  const canManage = role === 'it-admin'
  const [closingId, setClosingId] = useState<string | null>(null)
  const [returnTarget, setReturnTarget] = useState<'In Stock' | 'Assigned' | 'Retired'>('In Stock')

  return (
    <div className="space-y-3 p-4">
      {maintenanceTickets.map((t) => {
        const asset = assets.find((a) => a.id === t.assetId)
        const reporter = getEmployeeById(t.reportedByEmployeeId)
        return (
          <div key={t.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4 text-[12px]">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium text-[#6E6E6E]">
                  {t.id} · {t.assetId} {asset ? `(${asset.name})` : ''}
                </div>
                <h4 className="mt-0.5 text-[14px] font-semibold text-[#0D0D0D]">{t.issueSummary}</h4>
                <div className="mt-1 text-[11px] text-[#6E6E6E]">
                  Vendor: {t.vendorName} · Reported by: {reporter?.name ?? t.reportedByEmployeeId} · ETA: {t.expectedReturnDate}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[13px] font-semibold tabular-nums text-[#0D0D0D]">
                  {formatINR(t.estimatedCostINR)}
                </div>
                {canManage ? (
                  <select
                    value={t.status}
                    onChange={(e) => {
                      const next = e.target.value as MaintenanceStatus
                      if (next === 'Closed') setClosingId(t.id)
                      else updateMaintenanceStatus(t.id, next)
                    }}
                    className="mt-1.5 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium"
                  >
                    {STATUS_OPTS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                ) : (
                  <span className="mt-1 inline-block rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[11px] font-medium text-[#525252]">
                    {t.status}
                  </span>
                )}
              </div>
            </div>

            {closingId === t.id && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
                <span className="text-[11px] font-medium text-[#0D0D0D]">Return asset status after closing repair:</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <select value={returnTarget} onChange={(e) => setReturnTarget(e.target.value as 'In Stock' | 'Assigned' | 'Retired')} className="rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px]">
                    <option value="In Stock">In Stock</option>
                    <option value="Assigned">Assigned (Back to user)</option>
                    <option value="Retired">Retired</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      updateMaintenanceStatus(t.id, 'Closed', returnTarget)
                      setClosingId(null)
                    }}
                    className="rounded-full bg-[#171717] px-3 py-1 text-[11px] font-medium text-white"
                  >
                    Confirm Close
                  </button>
                  <button type="button" onClick={() => setClosingId(null)} className="rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px]">Cancel</button>
                </div>
              </div>
            )}
          </div>
        )
      })}
      {maintenanceTickets.length === 0 && (
        <div className="rounded-xl border border-dashed border-[#D4D4D4] p-8 text-center text-[12px] text-[#6E6E6E]">
          No active repair tickets.
        </div>
      )}
    </div>
  )
}
