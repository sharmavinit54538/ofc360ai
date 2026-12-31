import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { getTripEstimatedTotal } from '../../../lib/travelEngine'
import AccessRestrictedCard from '../AccessRestrictedCard'

export default function TravelApprovalsTab() {
  const { role, setRole, travelTrips, travelPolicy, updateTravelTripStatus } = useHarchiq()
  const [notes, setNotes] = useState<Record<string, string>>({})

  if (role === 'employee' || role === 'it-admin') {
    return (
      <AccessRestrictedCard
        feature="Travel Multi-Step Approvals"
        requiredRoles={['manager', 'hr-admin', 'executive']}
        onSwitchRole={setRole}
      />
    )
  }

  const queue = travelTrips.filter((t) =>
    ['Pending Manager', 'Pending HR/Finance', 'Pending Executive', 'Revision Requested'].includes(
      t.status
    )
  )

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3.5 py-2.5 text-[12px] text-[#404040]">
        Executive escalation threshold:{' '}
        <strong>₹{travelPolicy.executiveThresholdINR.toLocaleString('en-IN')}</strong>. Trips above
        this require executive sign-off before advance disbursement.
      </div>

      {queue.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5E5E5] p-6 text-center text-[13px] text-[#6E6E6E]">
          All travel requests are reviewed — nothing pending right now.
        </div>
      ) : (
        queue.map((trip) => {
          const est = getTripEstimatedTotal(trip)
          const hasOutOfPolicy = trip.expenseLines.some((e) => e.outOfPolicy)
          const note = notes[trip.id] ?? ''
          return (
            <div key={trip.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E6E6E]">
                    <span>{trip.id}</span>
                    <span>·</span>
                    <span>{trip.employeeName}</span>
                    <span>·</span>
                    <span>{trip.department}</span>
                  </div>
                  <h4 className="mt-0.5 text-[14.5px] font-semibold text-[#0D0D0D]">
                    {trip.title}
                  </h4>
                  <p className="mt-0.5 text-[12px] text-[#6E6E6E]">{trip.purpose}</p>
                </div>
                <div className="text-right">
                  <div className="text-[14px] font-semibold text-[#0D0D0D]">
                    ₹{est.toLocaleString('en-IN')}
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2 py-0.5 text-[10.5px] font-medium text-[#404040]">
                    {hasOutOfPolicy ? (
                      <>
                        <AlertTriangle className="h-3 w-3 text-[#B45309]" />
                        Policy Exception
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3 w-3 text-[#15803D]" />
                        In Policy
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-3 space-y-1 border-t border-[#F0F0F0] pt-2.5 text-[12px] text-[#404040]">
                {trip.legs.map((l) => (
                  <div key={l.id} className="flex justify-between">
                    <span>
                      {l.mode}: {l.from} → {l.to} ({l.date})
                    </span>
                    <span>₹{l.estimatedCostINR.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-col gap-2 border-t border-[#F0F0F0] pt-3 sm:flex-row">
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNotes((prev) => ({ ...prev, [trip.id]: e.target.value }))}
                  placeholder="Optional note (required for Revision / Reject)..."
                  className="min-h-[40px] flex-1 rounded-xl border border-[#E5E5E5] px-3 text-base sm:text-sm"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateTravelTripStatus(trip.id, 'Approved', note || undefined)}
                    className="min-h-[40px] rounded-full bg-[#1A63DB] px-4 text-[12px] font-medium text-white"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={!note.trim()}
                    onClick={() => updateTravelTripStatus(trip.id, 'Revision Requested', note)}
                    className="min-h-[40px] rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 text-[12px] font-medium text-[#92400E] disabled:opacity-40"
                  >
                    Request Revision
                  </button>
                  <button
                    type="button"
                    disabled={!note.trim()}
                    onClick={() => updateTravelTripStatus(trip.id, 'Rejected', note)}
                    className="min-h-[40px] rounded-full border border-[#FECACA] bg-[#FEF2F2] px-3 text-[12px] font-medium text-[#B91C1C] disabled:opacity-40"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
