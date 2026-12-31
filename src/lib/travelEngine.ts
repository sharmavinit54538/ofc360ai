import type {
  TravelCityTier,
  TravelExpenseCategory,
  TravelPolicyConfig,
  TravelTripRequest,
} from '../types/hrms'

export function calculateMileageAmount(
  vehicleType: 'Two-Wheeler' | 'Four-Wheeler',
  km: number,
  policy: TravelPolicyConfig
): number {
  const safeKm = Math.max(0, Number(km) || 0)
  const rate =
    vehicleType === 'Two-Wheeler'
      ? policy.mileageRateTwoWheeler
      : policy.mileageRateFourWheeler
  return Math.round(safeKm * rate)
}

export function checkExpensePolicy(
  category: TravelExpenseCategory,
  cityTier: TravelCityTier,
  amountINR: number,
  policy: TravelPolicyConfig
): { outOfPolicy: boolean; capINR?: number; reason?: string } {
  if (category === 'Hotel') {
    const cap = policy.hotelCapByTier[cityTier]
    if (amountINR > cap) {
      return {
        outOfPolicy: true,
        capINR: cap,
        reason: `Exceeds ${cityTier} hotel cap of ₹${cap.toLocaleString('en-IN')}.`,
      }
    }
  }
  if (category === 'Meals / Per-Diem') {
    const cap = policy.perDiemByTier[cityTier]
    if (amountINR > cap) {
      return {
        outOfPolicy: true,
        capINR: cap,
        reason: `Exceeds ${cityTier} daily per-diem cap of ₹${cap.toLocaleString('en-IN')}.`,
      }
    }
  }
  return { outOfPolicy: false }
}

export function getTripEstimatedTotal(trip: TravelTripRequest): number {
  const legsSum = trip.legs.reduce((sum, l) => sum + l.estimatedCostINR, 0)
  const expSum = trip.expenseLines.reduce((sum, e) => sum + e.amountINR, 0)
  return Math.max(legsSum, expSum)
}

export function reconcileTripAdvance(trip: TravelTripRequest): {
  advanceIssuedINR: number
  approvedExpensesINR: number
  netBalanceINR: number
  direction: 'Payable to Employee' | 'Refundable by Employee' | 'Balanced'
} {
  const advanceIssuedINR = trip.advanceIssuedINR
  const approvedExpensesINR = trip.expenseLines.reduce((sum, e) => sum + e.amountINR, 0)
  const diff = approvedExpensesINR - advanceIssuedINR
  if (diff > 0) {
    return {
      advanceIssuedINR,
      approvedExpensesINR,
      netBalanceINR: diff,
      direction: 'Payable to Employee',
    }
  }
  if (diff < 0) {
    return {
      advanceIssuedINR,
      approvedExpensesINR,
      netBalanceINR: Math.abs(diff),
      direction: 'Refundable by Employee',
    }
  }
  return {
    advanceIssuedINR,
    approvedExpensesINR,
    netBalanceINR: 0,
    direction: 'Balanced',
  }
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
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
