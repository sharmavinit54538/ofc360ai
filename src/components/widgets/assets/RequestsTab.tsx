import { Check, Plus, X } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { AssetItem, AssetRequest } from '../../../types/hrms'
import { AssignAssetModal, RequestAssetModal } from './AssignReturnModals'

export default function RequestsTab() {
  const {
    role,
    currentUser,
    employees,
    assets,
    assetRequests,
    updateAssetRequestStatus,
    getEmployeeById,
  } = useHarchiq()

  const [reqOpen, setReqOpen] = useState(false)
  const [fulfillingReq, setFulfillingReq] = useState<AssetRequest | null>(null)
  const [selectedStock, setSelectedStock] = useState<AssetItem | null>(null)

  const visibleRequests = assetRequests.filter((r) => {
    if (role === 'it-admin' || role === 'hr-admin' || role === 'executive') return true
    if (role === 'manager') {
      const reportIds = new Set(employees.filter((e) => e.managerId === currentUser.id).map((e) => e.id))
      return reportIds.has(r.employeeId) || r.employeeId === currentUser.id
    }
    return r.employeeId === currentUser.id
  })

  const matchingStock = fulfillingReq
    ? assets.filter((a) => a.status === 'In Stock' && a.category === fulfillingReq.category)
    : []

  const canAct = (r: AssetRequest) => {
    if (role === 'manager' && r.status === 'Pending Manager') return true
    if (role === 'hr-admin' && r.status === 'Pending HR') return true
    if (role === 'it-admin' && (r.status === 'Pending IT' || r.status === 'Approved')) return true
    return false
  }

  const nextApprovedStatus = (r: AssetRequest) => {
    if (r.status === 'Pending Manager') return 'Pending HR'
    if (r.status === 'Pending HR') return 'Pending IT'
    return 'Approved'
  }

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[12px] text-[#6E6E6E]">
          Pipeline: Pending Manager → Pending HR → Pending IT → Fulfilled
        </p>
        <button
          type="button"
          onClick={() => setReqOpen(true)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#1554BE]"
        >
          <Plus className="h-3.5 w-3.5" /> New Request
        </button>
      </div>

      <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
        {visibleRequests.map((r) => {
          const emp = getEmployeeById(r.employeeId)
          const actionable = canAct(r)
          return (
            <div key={r.id} className="flex flex-col gap-2.5 p-3.5 text-[12px] sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#0D0D0D]">{r.itemLabel}</span>
                  <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] text-[#525252]">{r.type}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${r.priority === 'High' ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#F4F4F4] text-[#525252]'}`}>
                    {r.priority}
                  </span>
                </div>
                <div className="mt-0.5 text-[11px] text-[#6E6E6E]">
                  {r.id} · {emp?.name ?? r.employeeId} · {r.reason}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${r.status === 'Fulfilled' ? 'bg-[#F0FDF4] text-[#15803D]' : r.status === 'Rejected' ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#FFFBEB] text-[#B45309]'}`}>
                  {r.status}
                </span>

                {actionable && role !== 'it-admin' && (
                  <>
                    <button type="button" onClick={() => updateAssetRequestStatus(r.id, nextApprovedStatus(r))} className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#15803D] hover:bg-[#F0FDF4]" aria-label="Approve">
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => updateAssetRequestStatus(r.id, 'Rejected')} className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] text-[#DC2626] hover:bg-[#FEF2F2]" aria-label="Reject">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}

                {actionable && role === 'it-admin' && (
                  <button
                    type="button"
                    onClick={() => setFulfillingReq(r)}
                    className="rounded-full bg-[#171717] px-3 py-1 text-[11px] font-medium text-white hover:opacity-90"
                  >
                    Fulfill from Stock
                  </button>
                )}
              </div>
            </div>
          )
        })}
        {visibleRequests.length === 0 && (
          <div className="px-4 py-8 text-center text-[12px] text-[#6E6E6E]">No asset requests found.</div>
        )}
      </div>

      {/* Pick In Stock Asset for Fulfillment */}
      {fulfillingReq && !selectedStock && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onClick={() => setFulfillingReq(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[440px] rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3">
              <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
                Select In Stock {fulfillingReq.category}
              </h3>
              <button type="button" onClick={() => setFulfillingReq(null)} className="rounded-full p-1 text-[#6E6E6E] hover:bg-[#F4F4F4]"><X className="h-4 w-4" /></button>
            </div>
            <div className="mt-3 space-y-2">
              {(matchingStock.length > 0 ? matchingStock : assets.filter((a) => a.status === 'In Stock')).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedStock(a)}
                  className="flex w-full items-center justify-between rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-left text-[12px] hover:border-[#171717]"
                >
                  <div>
                    <div className="font-semibold text-[#0D0D0D]">{a.name}</div>
                    <div className="text-[11px] text-[#6E6E6E]">{a.id} · {a.branch}</div>
                  </div>
                  <span className="rounded-full bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-medium text-[#15803D]">In Stock</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedStock && fulfillingReq && (
        <AssignAssetModal
          asset={selectedStock}
          preselectedEmployeeId={fulfillingReq.employeeId}
          onClose={() => { setSelectedStock(null); setFulfillingReq(null) }}
          onAssigned={() => updateAssetRequestStatus(fulfillingReq.id, 'Fulfilled', `Assigned ${selectedStock.id}`)}
        />
      )}

      {reqOpen && <RequestAssetModal onClose={() => setReqOpen(false)} />}
    </div>
  )
}
