import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { hasBookingConflict } from '../../../lib/bookingEngine'

const HOURS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00']

export default function FloorTimelineTab() {
  const { currentUser, workplaceResources, spaceBookings, createSpaceBooking } = useHarchiq()
  const [branch, setBranch] = useState<'Jaipur HQ' | 'Bengaluru Hub'>('Jaipur HQ')
  const [date, setDate] = useState('2026-12-31')

  const rooms = workplaceResources.filter(
    (r) => r.branch === branch && r.type === 'Conference Room'
  )
  const desks = workplaceResources.filter((r) => r.branch === branch && r.type === 'Hot Desk')
  const parking = workplaceResources.filter(
    (r) => r.branch === branch && r.type === 'Parking Slot'
  )

  const quickBookTile = (resId: string, resName: string, spaceType: 'Hot Desk' | 'Parking Slot') => {
    const conflict = hasBookingConflict(spaceBookings, {
      resourceId: resId,
      date,
      startTime: '09:30',
      endTime: '18:30',
    })
    if (conflict) return
    createSpaceBooking({
      resourceId: resId,
      resourceName: resName,
      spaceType,
      branch,
      employeeId: currentUser?.id ?? 'EMP-SELF',
      employeeName: currentUser?.name ?? 'Current User',
      date,
      startTime: '09:30',
      endTime: '18:30',
      fullDay: true,
      purpose: `Quick ${spaceType} reservation`,
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2.5">
        <select
          value={branch}
          onChange={(e) => setBranch(e.target.value as 'Jaipur HQ' | 'Bengaluru Hub')}
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        >
          <option value="Jaipur HQ">Jaipur HQ</option>
          <option value="Bengaluru Hub">Bengaluru Hub</option>
        </select>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
      </div>

      {/* Daily Room Timeline */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
          Daily Room Timeline (09:00 – 19:00)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-[11px]">
            <thead>
              <tr>
                <th className="w-36 pb-2 pr-2 font-medium text-[#6E6E6E]">Room</th>
                {HOURS.map((h) => (
                  <th key={h} className="pb-2 text-center font-medium text-[#6E6E6E]">
                    {h.slice(0, 2)}h
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {rooms.map((room) => (
                <tr key={room.id}>
                  <td className="py-2 pr-2 font-medium text-[#0D0D0D]">{room.name}</td>
                  {HOURS.map((h) => {
                    const nextH = `${String(Number(h.slice(0, 2)) + 1).padStart(2, '0')}:00`
                    const hit = hasBookingConflict(spaceBookings, {
                      resourceId: room.id,
                      date,
                      startTime: h,
                      endTime: nextH,
                    })
                    return (
                      <td key={h} className="p-0.5">
                        <div
                          title={hit ? `${hit.employeeName}: ${hit.purpose}` : 'Available'}
                          className={`h-7 rounded-md border ${
                            hit
                              ? 'border-[#1A63DB] bg-[#DBEAFE]'
                              : 'border-[#EDEDED] bg-[#FAFAFA]'
                          }`}
                        />
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hot Desk Grid */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
          Hot Desks (click available tile to reserve)
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {desks.map((d) => {
            const busy = hasBookingConflict(spaceBookings, {
              resourceId: d.id,
              date,
              startTime: '09:30',
              endTime: '18:30',
            })
            return (
              <button
                key={d.id}
                type="button"
                disabled={Boolean(busy || d.maintenance)}
                onClick={() => quickBookTile(d.id, d.name, 'Hot Desk')}
                className={`min-h-[48px] rounded-xl border p-2 text-center text-[11.5px] font-medium transition-colors ${
                  d.maintenance
                    ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                    : busy
                    ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-[#E5E5E5] bg-white text-[#0D0D0D] hover:border-[#1A63DB]'
                }`}
              >
                {d.name}
                <div className="text-[9.5px] font-normal text-[#6E6E6E]">
                  {d.maintenance ? 'Maint.' : busy ? 'Booked' : 'Free'}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Parking Grid */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
          Parking Slots (EV & Standard)
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
          {parking.map((p) => {
            const busy = hasBookingConflict(spaceBookings, {
              resourceId: p.id,
              date,
              startTime: '09:00',
              endTime: '18:30',
            })
            return (
              <button
                key={p.id}
                type="button"
                disabled={Boolean(busy || p.maintenance)}
                onClick={() => quickBookTile(p.id, p.name, 'Parking Slot')}
                className={`min-h-[48px] rounded-xl border p-2 text-center text-[11.5px] font-medium transition-colors ${
                  p.maintenance
                    ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                    : busy
                    ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-[#E5E5E5] bg-white text-[#0D0D0D] hover:border-[#1A63DB]'
                }`}
              >
                {p.name}
                <div className="text-[9.5px] font-normal text-[#6E6E6E]">
                  {p.amenities.includes('EV Charger') ? 'EV · ' : ''}
                  {p.maintenance ? 'Maint.' : busy ? 'Booked' : 'Free'}
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
