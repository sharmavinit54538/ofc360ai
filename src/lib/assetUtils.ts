import type { AssetAccessory, AssetCategory, AssetItem } from '../types/hrms'

export const ASSET_CATEGORIES: AssetCategory[] = [
  'Laptop',
  'Monitor',
  'Mobile',
  'Peripheral',
  'Access Card',
  'Furniture',
  'Other',
]

export const ASSET_ACCESSORIES: AssetAccessory[] = [
  'Charger',
  'Laptop Bag',
  'Mouse',
  'HDMI Cable',
  'Dock',
  'USB-C Cable',
]

export function generateAssetId(existing: AssetItem[]): string {
  const maxNum = existing.reduce((max, item) => {
    const m = item.id.match(/(\d+)$/)
    const n = m ? parseInt(m[1], 10) : 1000
    return Math.max(max, n)
  }, 1000)
  return `HQ-AST-${maxNum + 1}`
}

export function isSerialUnique(
  serial: string,
  existing: AssetItem[],
  excludeId?: string
): boolean {
  const normalized = serial.trim().toLowerCase()
  if (!normalized) return false
  return !existing.some(
    (a) => a.id !== excludeId && a.serialNumber.trim().toLowerCase() === normalized
  )
}

export function daysUntilDate(isoDate: string): number {
  const target = new Date(isoDate)
  if (Number.isNaN(target.getTime())) return 9999
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  target.setHours(0, 0, 0, 0)
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

/** Straight-line internal estimate (not a statutory tax calculation). */
export function estimateBookValueINR(asset: Pick<AssetItem, 'purchaseCostINR' | 'purchaseDate' | 'usefulLifeYears'>): number {
  const purchase = new Date(asset.purchaseDate)
  if (Number.isNaN(purchase.getTime())) return asset.purchaseCostINR
  const yearsElapsed = Math.max(
    0,
    (Date.now() - purchase.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
  )
  const life = Math.max(1, asset.usefulLifeYears || 3)
  const depreciated = asset.purchaseCostINR * Math.min(1, yearsElapsed / life)
  return Math.max(0, Math.round(asset.purchaseCostINR - depreciated))
}

export function buildAssetsCsv(
  assets: AssetItem[],
  getEmployeeName: (id?: string) => string
): string {
  const header = [
    'Asset ID',
    'Name',
    'Category',
    'Brand',
    'Model',
    'Serial Number',
    'Status',
    'Condition',
    'Branch',
    'Assigned To',
    'Purchase Date',
    'Purchase Cost (INR)',
    'Est. Book Value (INR)',
    'Warranty Expiry',
  ].join(',')

  const rows = assets.map((a) =>
    [
      a.id,
      `"${a.name}"`,
      a.category,
      `"${a.brand}"`,
      `"${a.model}"`,
      `"${a.serialNumber}"`,
      a.status,
      a.condition,
      `"${a.branch}"`,
      `"${a.assignedToEmployeeId ? getEmployeeName(a.assignedToEmployeeId) : ''}"`,
      a.purchaseDate,
      a.purchaseCostINR,
      estimateBookValueINR(a),
      a.warrantyExpiry,
    ].join(',')
  )

  return [header, ...rows].join('\n')
}
