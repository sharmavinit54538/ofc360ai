import type { FieldVisit, VisitOutcome } from '../types/hrms'

function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function computeRouteEstimateKm(visits: FieldVisit[]): number {
  const withCoords = visits
    .filter((v) => typeof v.lat === 'number' && typeof v.lng === 'number')
    .sort((a, b) => (a.checkInTime ?? '').localeCompare(b.checkInTime ?? ''))

  let total = 0
  for (let i = 1; i < withCoords.length; i++) {
    const prev = withCoords[i - 1]
    const curr = withCoords[i]
    total += haversineKm(prev.lat!, prev.lng!, curr.lat!, curr.lng!)
  }
  return Number(total.toFixed(1))
}

export function groupVisitsByRepDay(
  visits: FieldVisit[]
): Array<{ key: string; repName: string; date: string; stops: FieldVisit[]; estimateKm: number }> {
  const map = new Map<string, FieldVisit[]>()
  for (const v of visits) {
    const key = `${v.repName}__${v.date}`
    const arr = map.get(key) ?? []
    arr.push(v)
    map.set(key, arr)
  }

  return Array.from(map.entries()).map(([key, stops]) => {
    const [repName, date] = key.split('__')
    const sorted = [...stops].sort((a, b) =>
      (a.checkInTime ?? '99:99').localeCompare(b.checkInTime ?? '99:99')
    )
    return {
      key,
      repName,
      date,
      stops: sorted,
      estimateKm: computeRouteEstimateKm(sorted),
    }
  })
}

export function computeOutcomeFunnel(
  visits: FieldVisit[]
): Array<{ outcome: string; count: number }> {
  const outcomes: VisitOutcome[] = [
    'Interested',
    'Follow-Up Scheduled',
    'Proposal Sent',
    'Closed Won',
    'Support Resolved',
    'Not Available',
  ]
  return outcomes.map((o) => ({
    outcome: o.split(' ')[0],
    count: visits.filter((v) => v.outcome === o).length,
  }))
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
