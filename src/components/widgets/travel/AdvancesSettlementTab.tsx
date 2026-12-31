import { ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { reconcileTripAdvance } from '../../../lib/travelEngine'

interface AdvancesSettlementTabProps {
  onRunPrompt?: (prompt: string) => void
}

export default function AdvancesSettlementTab({ onRunPrompt }: AdvancesSettlementTabProps) {
  const {
    role,
    currentUser,
    travelTrips,
    disburseTravelAdvance,
    settleTravelTrip,
    pushTripBalanceToPayroll,
  } = useHarchiq()

  const [utrInputs, setUtrInputs] = useState<Record<string, string>>({})

  const visibleTrips =
    role === 'hr-admin' || role === 'executive'
      ? travelTrips
      : travelTrips.filter(
          (t) => t.employeeId === currentUser?.id || t.employeeName === currentUser?.name
        )

  return (
    <div className="space-y-3">
      {visibleTrips.map((trip) => {
        const rec = reconcileTripAdvance(trip)
        const utr = utrInputs[trip.id] ?? `UTR-${trip.id.slice(-3)}`
        return (
          <div key={trip.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[11px] text-[#6E6E6E]">
                  {trip.id} · {trip.employeeName} · {trip.status}
                </div>
                <h4 className="text-[14.5px] font-semibold text-[#0D0D0D]">{trip.title}</h4>
              </div>
              {trip.pushedToPayroll && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-2.5 py-0.5 text-[11px] font-medium text-[#15803D]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Synced to Payroll #12
                </span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] p-3">
                <div className="text-[11px] text-[#6E6E6E]">Advance Issued</div>
                <div className="mt-0.5 text-[15px] font-semibold text-[#0D0D0D]">
                  ₹{rec.advanceIssuedINR.toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] p-3">
                <div className="text-[11px] text-[#6E6E6E]">Approved Expenses</div>
                <div className="mt-0.5 text-[15px] font-semibold text-[#0D0D0D]">
                  ₹{rec.approvedExpensesINR.toLocaleString('en-IN')}
                </div>
              </div>
              <div
                className={`rounded-xl border p-3 ${
                  rec.direction === 'Refundable by Employee'
                    ? 'border-[#FDE68A] bg-[#FFFBEB]'
                    : 'border-[#BBF7D0] bg-[#F0FDF4]'
                }`}
              >
                <div className="text-[11px] text-[#404040]">{rec.direction}</div>
                <div className="mt-0.5 text-[15px] font-semibold text-[#0D0D0D]">
                  ₹{rec.netBalanceINR.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {role === 'hr-admin' && (
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#F0F0F0] pt-3">
                {trip.advanceIssuedINR === 0 && trip.advanceRequestedINR > 0 && (
                  <>
                    <input
                      type="text"
                      value={utr}
                      onChange={(e) =>
                        setUtrInputs((prev) => ({ ...prev, [trip.id]: e.target.value }))
                      }
                      placeholder="UTR ref"
                      className="min-h-[38px] w-36 rounded-lg border border-[#E5E5E5] px-2.5 text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        disburseTravelAdvance(trip.id, trip.advanceRequestedINR, utr)
                      }
                      className="min-h-[38px] rounded-full bg-[#171717] px-3.5 text-[12px] font-medium text-white"
                    >
                      Mark Advance Disbursed
                    </button>
                  </>
                )}

                {rec.direction === 'Payable to Employee' &&
                  rec.netBalanceINR > 0 &&
                  !trip.pushedToPayroll && (
                    <button
                      type="button"
                      onClick={() => {
                        pushTripBalanceToPayroll(trip.id, rec.netBalanceINR)
                        onRunPrompt?.('reimbursement')
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-full bg-[#1A63DB] px-3.5 text-[12px] font-medium text-white"
                    >
                      Push Balance to Payroll Reimbursements
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  )}

                {trip.status !== 'Settled' && (
                  <button
                    type="button"
                    onClick={() => settleTravelTrip(trip.id)}
                    className="min-h-[38px] rounded-full border border-[#E5E5E5] bg-white px-3.5 text-[12px] font-medium text-[#0D0D0D] hover:border-[#171717]"
                  >
                    Close & Settle Trip
                  </button>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
