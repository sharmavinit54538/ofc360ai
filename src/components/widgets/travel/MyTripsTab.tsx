import { AlertTriangle, Car, Plane, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import {
  calculateMileageAmount,
  checkExpensePolicy,
} from '../../../lib/travelEngine'
import type {
  TravelCityTier,
  TravelExpenseCategory,
  TravelLeg,
  TravelLegMode,
} from '../../../types/hrms'

const LEG_MODES: TravelLegMode[] = ['Flight', 'Train', 'Bus', 'Cab', 'Hotel']
const CITY_TIERS: TravelCityTier[] = ['Tier 1 Metro', 'Tier 2 / Jaipur', 'Other']
const EXP_CATEGORIES: TravelExpenseCategory[] = [
  'Flight / Train',
  'Hotel',
  'Meals / Per-Diem',
  'Local Cab',
  'Mileage / Fuel',
  'Misc',
]

export default function MyTripsTab() {
  const {
    currentUser,
    role,
    travelTrips,
    travelPolicy,
    createTravelTrip,
    addTravelExpenseLine,
  } = useHarchiq()

  // Pre-trip form
  const [title, setTitle] = useState('')
  const [purpose, setPurpose] = useState('')
  const [costCenter, setCostCenter] = useState('CC-ENG-01')
  const [advanceReq, setAdvanceReq] = useState('0')
  const [legs, setLegs] = useState<TravelLeg[]>([
    { id: 'L-1', mode: 'Flight', date: '2027-01-15', from: 'Jaipur (JAI)', to: 'Mumbai (BOM)', estimatedCostINR: 6500 },
  ])

  // Add expense line form
  const [selectedTripId, setSelectedTripId] = useState(travelTrips[0]?.id ?? '')
  const [expCat, setExpCat] = useState<TravelExpenseCategory>('Meals / Per-Diem')
  const [expTier, setExpTier] = useState<TravelCityTier>('Tier 2 / Jaipur')
  const [expDate, setExpDate] = useState('2026-12-31')
  const [merchant, setMerchant] = useState('')
  const [amount, setAmount] = useState('')
  const [receiptLabel, setReceiptLabel] = useState('')
  const [justification, setJustification] = useState('')
  const [vehicleType, setVehicleType] = useState<'Two-Wheeler' | 'Four-Wheeler'>('Four-Wheeler')
  const [km, setKm] = useState('50')

  const isMileage = expCat === 'Mileage / Fuel'
  const computedAmount = isMileage
    ? calculateMileageAmount(vehicleType, Number(km), travelPolicy)
    : Math.max(0, Number(amount) || 0)

  const policyCheck = checkExpensePolicy(expCat, expTier, computedAmount, travelPolicy)

  const visibleTrips = useMemo(() => {
    if (role === 'hr-admin' || role === 'executive') return travelTrips
    return travelTrips.filter(
      (t) => t.employeeId === currentUser?.id || t.employeeName === currentUser?.name
    )
  }, [travelTrips, role, currentUser])

  const addLeg = () => {
    setLegs((prev) => [
      ...prev,
      { id: `L-${Date.now()}`, mode: 'Hotel', date: '2027-01-15', from: '', to: '', estimatedCostINR: 3500 },
    ])
  }

  const handleCreateTrip = () => {
    if (!title.trim() || !purpose.trim()) return
    const created = createTravelTrip({
      title: title.trim(),
      purpose: purpose.trim(),
      costCenter,
      employeeId: currentUser?.id ?? 'EMP-SELF',
      employeeName: currentUser?.name ?? 'Current User',
      department: currentUser?.department ?? 'Engineering',
      legs,
      advanceRequestedINR: Math.max(0, Number(advanceReq) || 0),
    })
    setSelectedTripId(created.id)
    setTitle('')
    setPurpose('')
    setAdvanceReq('0')
  }

  const handleAddExpense = () => {
    const tripId = selectedTripId || visibleTrips[0]?.id
    if (!tripId || computedAmount <= 0) return
    if (policyCheck.outOfPolicy && !justification.trim()) return
    addTravelExpenseLine(tripId, {
      category: expCat,
      cityTier: expTier,
      date: expDate,
      merchant: isMileage
        ? `Personal ${vehicleType} (${km} km)`
        : merchant.trim() || expCat,
      amountINR: computedAmount,
      receiptLabel: receiptLabel.trim() || undefined,
      isMileage,
      vehicleType: isMileage ? vehicleType : undefined,
      km: isMileage ? Number(km) : undefined,
      outOfPolicy: policyCheck.outOfPolicy,
      justification: policyCheck.outOfPolicy ? justification.trim() : undefined,
    })
    setMerchant('')
    setAmount('')
    setReceiptLabel('')
    setJustification('')
  }

  return (
    <div className="space-y-5">
      {/* Pre-Trip Request Form */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
        <div className="mb-3 flex items-center gap-2 text-[13.5px] font-semibold text-[#0D0D0D]">
          <Plane className="h-4 w-4 text-[#1A63DB]" />
          New Pre-Trip Request
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Trip Title (e.g., Jaipur ↔ Delhi Client Demo)"
            className="min-h-[44px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
          />
          <input
            type="text"
            value={costCenter}
            onChange={(e) => setCostCenter(e.target.value)}
            placeholder="Cost Center"
            className="min-h-[44px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
          />
        </div>

        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <input
            type="text"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="Business purpose"
            className="min-h-[44px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:col-span-2 sm:text-sm"
          />
          <input
            type="number"
            min={0}
            value={advanceReq}
            onChange={(e) => setAdvanceReq(e.target.value)}
            placeholder="Cash Advance ₹"
            className="min-h-[44px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
          />
        </div>

        {/* Multi-leg itinerary */}
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between text-[12px] font-medium text-[#6E6E6E]">
            <span>Itinerary Segments ({legs.length})</span>
            <button
              type="button"
              onClick={addLeg}
              className="inline-flex items-center gap-1 text-[#1A63DB]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Leg
            </button>
          </div>
          {legs.map((leg, i) => (
            <div key={leg.id} className="grid grid-cols-2 gap-2 sm:grid-cols-12">
              <select
                value={leg.mode}
                onChange={(e) =>
                  setLegs((prev) =>
                    prev.map((l, idx) =>
                      idx === i ? { ...l, mode: e.target.value as TravelLegMode } : l
                    )
                  )
                }
                className="min-h-[40px] rounded-lg border border-[#E5E5E5] bg-white px-2 text-base sm:col-span-2 sm:text-sm"
              >
                {LEG_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={leg.date}
                onChange={(e) =>
                  setLegs((prev) =>
                    prev.map((l, idx) => (idx === i ? { ...l, date: e.target.value } : l))
                  )
                }
                className="min-h-[40px] rounded-lg border border-[#E5E5E5] bg-white px-2 text-base sm:col-span-3 sm:text-sm"
              />
              <input
                type="text"
                value={leg.from}
                onChange={(e) =>
                  setLegs((prev) =>
                    prev.map((l, idx) => (idx === i ? { ...l, from: e.target.value } : l))
                  )
                }
                placeholder="From"
                className="min-h-[40px] rounded-lg border border-[#E5E5E5] bg-white px-2 text-base sm:col-span-2 sm:text-sm"
              />
              <input
                type="text"
                value={leg.to}
                onChange={(e) =>
                  setLegs((prev) =>
                    prev.map((l, idx) => (idx === i ? { ...l, to: e.target.value } : l))
                  )
                }
                placeholder="To"
                className="min-h-[40px] rounded-lg border border-[#E5E5E5] bg-white px-2 text-base sm:col-span-2 sm:text-sm"
              />
              <input
                type="number"
                value={leg.estimatedCostINR}
                onChange={(e) =>
                  setLegs((prev) =>
                    prev.map((l, idx) =>
                      idx === i ? { ...l, estimatedCostINR: Number(e.target.value) || 0 } : l
                    )
                  )
                }
                placeholder="Est ₹"
                className="min-h-[40px] rounded-lg border border-[#E5E5E5] bg-white px-2 text-base sm:col-span-2 sm:text-sm"
              />
              {legs.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLegs((prev) => prev.filter((_, idx) => idx !== i))}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#6E6E6E] hover:text-[#B91C1C] sm:col-span-1"
                  aria-label="Remove leg"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={handleCreateTrip}
            disabled={!title.trim() || !purpose.trim()}
            className="min-h-[42px] rounded-full bg-[#1A63DB] px-5 text-[12.5px] font-medium text-white disabled:opacity-40"
          >
            Submit Trip Request
          </button>
        </div>
      </div>

      {/* Add Itemized Expense / Mileage Line */}
      {visibleTrips.length > 0 && (
        <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
          <div className="mb-3 flex items-center gap-2 text-[13.5px] font-semibold text-[#0D0D0D]">
            <Car className="h-4 w-4 text-[#1A63DB]" />
            Log Expense Line / Mileage Calculator
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <select
              value={selectedTripId || visibleTrips[0]?.id}
              onChange={(e) => setSelectedTripId(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
            >
              {visibleTrips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} · {t.title}
                </option>
              ))}
            </select>
            <select
              value={expCat}
              onChange={(e) => setExpCat(e.target.value as TravelExpenseCategory)}
              className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
            >
              {EXP_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={expTier}
              onChange={(e) => setExpTier(e.target.value as TravelCityTier)}
              className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
            >
              {CITY_TIERS.map((tier) => (
                <option key={tier} value={tier}>
                  {tier}
                </option>
              ))}
            </select>
          </div>

          {isMileage ? (
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as 'Two-Wheeler' | 'Four-Wheeler')}
                className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
              >
                <option value="Two-Wheeler">
                  Two-Wheeler (₹{travelPolicy.mileageRateTwoWheeler}/km)
                </option>
                <option value="Four-Wheeler">
                  Four-Wheeler (₹{travelPolicy.mileageRateFourWheeler}/km)
                </option>
              </select>
              <input
                type="number"
                min={0}
                value={km}
                onChange={(e) => setKm(e.target.value)}
                placeholder="Distance (km)"
                className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
              />
              <div className="flex min-h-[42px] items-center rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] px-3 text-[13px] font-semibold text-[#0D0D0D]">
                Calculated: ₹{computedAmount.toLocaleString('en-IN')}
              </div>
            </div>
          ) : (
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-4">
              <input
                type="date"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
                className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
              />
              <input
                type="text"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                placeholder="Merchant"
                className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
              />
              <input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount ₹"
                className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
              />
              <input
                type="text"
                value={receiptLabel}
                onChange={(e) => setReceiptLabel(e.target.value)}
                placeholder="Receipt stub (e.g. INV.pdf)"
                className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
              />
            </div>
          )}

          {policyCheck.outOfPolicy && (
            <div className="mt-2.5 space-y-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3">
              <div className="flex items-center gap-1.5 text-[12px] font-medium text-[#92400E]">
                <AlertTriangle className="h-4 w-4 text-[#B45309]" />
                Out-of-Policy: {policyCheck.reason} Justification required.
              </div>
              <input
                type="text"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                placeholder="Brief justification for exceeding cap..."
                className="min-h-[40px] w-full rounded-lg border border-[#FDE68A] bg-white px-3 text-base sm:text-sm"
              />
            </div>
          )}

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={handleAddExpense}
              disabled={computedAmount <= 0 || (policyCheck.outOfPolicy && !justification.trim())}
              className="min-h-[42px] rounded-full bg-[#171717] px-5 text-[12.5px] font-medium text-white disabled:opacity-40"
            >
              Add Expense Line
            </button>
          </div>
        </div>
      )}

      {/* Trip Cards */}
      <div className="space-y-3">
        {visibleTrips.map((trip) => (
          <div key={trip.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium text-[#6E6E6E]">
                  {trip.id} · {trip.costCenter} · {trip.employeeName}
                </div>
                <div className="text-[14px] font-semibold text-[#0D0D0D]">{trip.title}</div>
                <div className="mt-0.5 text-[12px] text-[#6E6E6E]">{trip.purpose}</div>
              </div>
              <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[11px] font-medium text-[#404040]">
                {trip.status}
              </span>
            </div>

            {trip.expenseLines.length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-[#F0F0F0] pt-3">
                {trip.expenseLines.map((e) => (
                  <div
                    key={e.id}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-[12px] ${
                      e.outOfPolicy ? 'bg-[#FFFBEB] text-[#92400E]' : 'bg-[#F9F9F8] text-[#404040]'
                    }`}
                  >
                    <span>
                      <strong>{e.category}</strong> · {e.merchant} ({e.cityTier})
                      {e.outOfPolicy && ' · Out-of-Policy'}
                    </span>
                    <span className="font-semibold text-[#0D0D0D]">
                      ₹{e.amountINR.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
