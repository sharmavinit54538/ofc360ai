import type { SpaceBooking, WorkplaceResource } from '../types/hrms'

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function hasBookingConflict(
  existing: SpaceBooking[],
  candidate: {
    resourceId: string
    date: string
    startTime: string
    endTime: string
    employeeId?: string
    spaceType?: SpaceBooking['spaceType']
  },
  excludeBookingId?: string
): SpaceBooking | undefined {
  const candStart = toMinutes(candidate.startTime)
  const candEnd = toMinutes(candidate.endTime)

  return existing.find((b) => {
    if (b.status === 'Cancelled' || b.id === excludeBookingId) return false
    if (b.date !== candidate.date) return false
    const bStart = toMinutes(b.startTime)
    const bEnd = toMinutes(b.endTime)
    const overlaps = candStart < bEnd && candEnd > bStart
    if (!overlaps) return false

    // Same resource double-booking
    if (b.resourceId === candidate.resourceId) return true

    // Same employee double-booking same desk/parking slot type simultaneously
    if (
      candidate.employeeId &&
      b.employeeId === candidate.employeeId &&
      candidate.spaceType &&
      b.spaceType === candidate.spaceType &&
      candidate.spaceType !== 'Conference Room'
    ) {
      return true
    }

    return false
  })
}

export function expandRecurringSlots(
  startDate: string,
  weeks: number
): string[] {
  const safeWeeks = Math.min(4, Math.max(1, weeks))
  const base = new Date(`${startDate}T00:00:00`)
  const dates: string[] = []
  for (let i = 0; i < safeWeeks; i++) {
    const d = new Date(base.getTime() + i * 7 * 24 * 60 * 60 * 1000)
    dates.push(d.toISOString().slice(0, 10))
  }
  return dates
}

export function computeUtilizationPct(
  bookings: SpaceBooking[],
  resources: WorkplaceResource[],
  targetDate: string
): number {
  const activeResources = resources.filter((r) => !r.maintenance)
  if (activeResources.length === 0) return 0
  const usedIds = new Set(
    bookings
      .filter((b) => b.status !== 'Cancelled' && b.date === targetDate)
      .map((b) => b.resourceId)
  )
  return Math.round((usedIds.size / activeResources.length) * 100)
}

export function generateBookingIcs(booking: SpaceBooking): void {
  const d = booking.date.replace(/-/g, '')
  const start = booking.startTime.replace(':', '') + '00'
  const end = booking.endTime.replace(':', '') + '00'
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ofc360//Workplace Booking//EN',
    'BEGIN:VEVENT',
    `UID:${booking.id}@ofc360.com`,
    `DTSTART:${d}T${start}`,
    `DTEND:${d}T${end}`,
    `SUMMARY:${booking.resourceName} — ${booking.purpose}`,
    `LOCATION:${booking.branch}`,
    `DESCRIPTION:Booked by ${booking.employeeName}. Please check in within 15 min of start.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${booking.id}.ics`
  a.click()
  URL.revokeObjectURL(url)
}

function escapeCsvCell(raw: unknown): string {
  const s = String(raw ?? '')
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return `"${neutralized.replace(/"/g, '""')}"`
}

export function safeExportCsv(
  headers: string[],
  rows: Array<Array<unknown>>,
  filename: string
): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ]
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
