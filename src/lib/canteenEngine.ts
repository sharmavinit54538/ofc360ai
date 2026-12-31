import type {
  CanteenBillingConfig,
  DietaryTag,
  MealOptIn,
  OfficeEvent,
} from '../types/hrms'

export function isCutoffPassed(cutoffHHMM: string, now: Date = new Date()): boolean {
  const [ch, cm] = cutoffHHMM.split(':').map(Number)
  const cutoffMins = (ch || 10) * 60 + (cm || 30)
  const nowMins = now.getHours() * 60 + now.getMinutes()
  return nowMins > cutoffMins
}

export function computeKitchenHeadcount(
  optIns: MealOptIn[]
): { totalMeals: number; byDiet: Record<DietaryTag, number> } {
  const byDiet: Record<DietaryTag, number> = {
    Veg: 0,
    Jain: 0,
    Vegan: 0,
    'Gluten-Free': 0,
  }
  let totalMeals = 0
  for (const o of optIns) {
    if (o.status === 'Opted Out') continue
    const qty = o.guestMeal ? 2 : 1
    totalMeals += qty
    byDiet[o.dietaryPref] += qty
  }
  return { totalMeals, byDiet }
}

export function computeMonthlyMealBill(
  totalMeals: number,
  config: CanteenBillingConfig
): {
  grossINR: number
  companySubsidyINR: number
  employeeShareINR: number
} {
  const grossINR = totalMeals * config.mealRateINR
  const companySubsidyINR = Math.round((grossINR * config.companySubsidyPct) / 100)
  const employeeShareINR = grossINR - companySubsidyINR
  return { grossINR, companySubsidyINR, employeeShareINR }
}

export function buildPassCodeMatrix(seed: string, size = 7): boolean[][] {
  let hash = 2166136261
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const grid: boolean[][] = []
  for (let r = 0; r < size; r++) {
    const row: boolean[] = []
    for (let c = 0; c < size; c++) {
      const bit = ((hash >>> ((r * size + c) % 28)) ^ (r * 3 + c * 5)) & 1
      row.push(bit === 1 || r === 0 || r === size - 1 || c === 0 || c === size - 1)
    }
    grid.push(row)
  }
  return grid
}

export function generateEventIcs(ev: OfficeEvent): void {
  const d = ev.date.replace(/-/g, '')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ofc360//Office Events//EN',
    'BEGIN:VEVENT',
    `UID:${ev.id}@ofc360.com`,
    `DTSTART:${d}T053000Z`,
    `DTEND:${d}T073000Z`,
    `SUMMARY:${ev.title}`,
    `LOCATION:${ev.venue}`,
    `DESCRIPTION:${ev.description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${ev.id}.ics`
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
