import { CheckCircle2, MapPin, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { expandRecurringSlots, hasBookingConflict } from '../../../lib/bookingEngine'
import type { SpaceType } from '../../../types/hrms'

const SPACE_TYPES: SpaceType[] = ['Conference Room', 'Hot Desk', 'Parking Slot']
const AMENITY_FILTERS = [
  'VC Screen',
  'Whiteboard',
  'Quiet Zone',
  'Dual Monitor',
  '2-Wheeler',
  '4-Wheeler',
  'EV Charger',
]

export default function BookSpaceTab() {
  const {
    currentUser,
    workplaceResources,
    spaceBookings,
    createSpaceBooking,
  } = useHarchiq()

  const [spaceType, setSpaceType] = useState<SpaceType>('Conference Room')
  const [branch, setBranch] = useState<'Jaipur HQ' | 'Bengaluru Hub'>('Jaipur HQ')
  const [date, setDate] = useState('2026-12-31')
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('11:00')
  const [fullDay, setFullDay] = useState(false)
  const [selectedAmenity, setSelectedAmenity] = useState<string>('')
  const [purpose, setPurpose] = useState('Team sync')
  const [recurringWeeks, setRecurringWeeks] = useState(1)
  const [linkedRef, setLinkedRef] = useState('')
  const [toast, setToast] = useState<string | null>(null)

  const effStart = fullDay ? '09:00' : startTime
  const effEnd = fullDay ? '18:30' : endTime

  const filteredResources = useMemo(() => {
    return workplaceResources.filter((r) => {
      if (r.type !== spaceType || r.branch !== branch) return false
      if (selectedAmenity && !r.amenities.includes(selectedAmenity)) return false
      return true
    })
  }, [workplaceResources, spaceType, branch, selectedAmenity])

  const handleBook = (resourceId: string, resourceName: string) => {
    const dates = expandRecurringSlots(date, recurringWeeks)
    let booked = 0
    for (const d of dates) {
      const conflict = hasBookingConflict(spaceBookings, {
        resourceId,
        date: d,
        startTime: effStart,
        endTime: effEnd,
        employeeId: currentUser?.id,
        spaceType,
      })
      if (!conflict) {
        createSpaceBooking({
          resourceId,
          resourceName,
          spaceType,
          branch,
          employeeId: currentUser?.id ?? 'EMP-SELF',
          employeeName: currentUser?.name ?? 'Current User',
          date: d,
          startTime: effStart,
          endTime: effEnd,
          fullDay,
          purpose: purpose.trim() || `${spaceType} booking`,
          linkedVisitorRef: linkedRef.trim() || undefined,
        })
        booked += 1
      }
    }
    setToast(
      booked > 0
        ? `Booked ${resourceName} (${booked} slot${booked > 1 ? 's' : ''}).`
        : `Could not book ${resourceName} due to a conflict.`
    )
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <div className="space-y-4">
      {/* Type toggle */}
      <div className="flex flex-wrap gap-2">
        {SPACE_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setSpaceType(t)
              setFullDay(t !== 'Conference Room')
            }}
            className={`min-h-[40px] rounded-full border px-4 text-[12.5px] font-medium transition-colors ${
              spaceType === t
                ? 'border-[#171717] bg-[#171717] text-white'
                : 'border-[#E5E5E5] bg-white text-[#404040] hover:border-[#171717]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <select
          value={branch}
          onChange={(e) => setBranch(e.target.value as 'Jaipur HQ' | 'Bengaluru Hub')}
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        >
          <option value="Jaipur HQ">Jaipur HQ</option>
          <option value="Bengaluru Hub">Bengaluru Hub</option>
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
        {!fullDay ? (
          <div className="flex gap-1.5">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-white px-2 text-base sm:text-sm"
            />
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-white px-2 text-base sm:text-sm"
            />
          </div>
        ) : (
          <div className="flex min-h-[42px] items-center rounded-xl border border-[#E5E5E5] bg-white px-3 text-[12.5px] text-[#404040]">
            Full Day (09:00 – 18:30)
          </div>
        )}
        <select
          value={selectedAmenity}
          onChange={(e) => setSelectedAmenity(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        >
          <option value="">All amenities</option>
          {AMENITY_FILTERS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          placeholder="Purpose / meeting title"
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:col-span-2 sm:text-sm"
        />
        <select
          value={recurringWeeks}
          onChange={(e) => setRecurringWeeks(Number(e.target.value))}
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        >
          <option value={1}>One-time booking</option>
          <option value={2}>Repeat weekly (2 wks)</option>
          <option value={3}>Repeat weekly (3 wks)</option>
          <option value={4}>Repeat weekly (4 wks)</option>
        </select>
        <input
          type="text"
          value={linkedRef}
          onChange={(e) => setLinkedRef(e.target.value)}
          placeholder="Link Visitor / Interview ID"
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
      </div>

      {toast && (
        <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2 text-[12px] font-medium text-[#15803D]">
          <CheckCircle2 className="h-4 w-4" />
          {toast}
        </div>
      )}

      {/* Availability Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredResources.map((res) => {
          const conflict = hasBookingConflict(spaceBookings, {
            resourceId: res.id,
            date,
            startTime: effStart,
            endTime: effEnd,
          })
          const unavailable = Boolean(res.maintenance || conflict)
          return (
            <div
              key={res.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[14px] font-semibold text-[#0D0D0D]">{res.name}</div>
                    <div className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] text-[#6E6E6E]">
                      <MapPin className="h-3 w-3" />
                      {res.zone}
                      {res.capacity ? (
                        <span className="ml-1 inline-flex items-center gap-0.5">
                          · <Users className="h-3 w-3" /> {res.capacity}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                      res.maintenance
                        ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                        : conflict
                        ? 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                        : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'
                    }`}
                  >
                    {res.maintenance ? 'Maintenance' : conflict ? 'Booked' : 'Available'}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1">
                  {res.amenities.map((a) => (
                    <span
                      key={a}
                      className="rounded-md bg-[#F4F4F4] px-2 py-0.5 text-[10.5px] text-[#404040]"
                    >
                      {a}
                    </span>
                  ))}
                </div>
                {conflict && (
                  <div className="mt-2 text-[11px] text-[#B91C1C]">
                    Conflict: {conflict.employeeName} ({conflict.startTime}–{conflict.endTime})
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={unavailable}
                onClick={() => handleBook(res.id, res.name)}
                className="mt-3 min-h-[40px] w-full rounded-full bg-[#1A63DB] px-4 text-[12px] font-medium text-white transition-opacity hover:opacity-90 disabled:bg-[#E5E5E5] disabled:text-[#6E6E6E]"
              >
                {unavailable ? 'Unavailable' : 'Book Now'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
