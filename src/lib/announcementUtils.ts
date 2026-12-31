import type {
  Announcement,
  AnnouncementCategory,
  AnnouncementEmoji,
  AnnouncementReceipt,
  Employee,
  UserRole,
} from '../types/hrms'

export const ANNOUNCEMENT_CATEGORIES: AnnouncementCategory[] = [
  'Company News',
  'Policy Update',
  'Holiday / Office',
  'IT & Security',
  'Event',
  'Payroll / HR',
  'Urgent Alert',
]

export const ANNOUNCEMENT_EMOJIS: AnnouncementEmoji[] = ['👍', '❤️', '🎉', '🙏']

export const INTERNAL_ACTION_LINKS = [
  { label: 'Open Smart Attendance', prompt: 'mark attendance' },
  { label: 'Open Privacy Policy', prompt: 'privacy policy' },
  { label: 'Open Assets', prompt: 'Assets & Inventory' },
  { label: 'Open Payroll', prompt: 'payroll approvals' },
  { label: 'Open Leave', prompt: 'attendance & leave' },
  { label: 'Open Org Tree', prompt: 'View Org Tree' },
]

/**
 * Pure eligibility matcher checking status, publish schedule, expiry, and audience targets.
 * Empty target arrays inside a dimension act as "any".
 */
export function doesEmployeeMatchAudience(
  employee: Employee,
  role: UserRole,
  announcement: Announcement,
  nowMs: number = Date.now()
): boolean {
  if (announcement.status !== 'Published') return false
  const pubTime = new Date(announcement.publishAt).getTime()
  if (!Number.isNaN(pubTime) && pubTime > nowMs) return false
  if (announcement.expiresAt) {
    const expTime = new Date(announcement.expiresAt).getTime()
    if (!Number.isNaN(expTime) && expTime < nowMs) return false
  }

  if (announcement.audienceType === 'Org-Wide') return true

  const deptMatch =
    announcement.targetDepartments.length === 0 ||
    announcement.targetDepartments.includes(employee.department)
  const branchMatch =
    announcement.targetBranches.length === 0 ||
    announcement.targetBranches.includes(employee.location)
  const roleMatch =
    announcement.targetRoles.length === 0 ||
    announcement.targetRoles.includes(role)

  return deptMatch && branchMatch && roleMatch
}

export interface AnnouncementStats {
  targetEmployees: Employee[]
  targetCount: number
  readCount: number
  readPct: number
  ackCount: number
  ackPct: number
  pendingAckCount: number
  unreadEmployees: Employee[]
}

export function computeAnnouncementStats(
  announcement: Announcement,
  employees: Employee[],
  receipts: AnnouncementReceipt[]
): AnnouncementStats {
  const targetEmployees = employees.filter((emp) =>
    doesEmployeeMatchAudience(emp, emp.role, { ...announcement, status: 'Published', publishAt: '2000-01-01' })
  )
  const receiptByEmp = new Map(
    receipts
      .filter((r) => r.announcementId === announcement.id)
      .map((r) => [r.employeeId, r])
  )

  let readCount = 0
  let ackCount = 0
  const unreadEmployees: Employee[] = []

  for (const emp of targetEmployees) {
    const rec = receiptByEmp.get(emp.id)
    if (rec?.readAt) {
      readCount += 1
    } else {
      unreadEmployees.push(emp)
    }
    if (
      rec?.acknowledgedAt &&
      (rec.acknowledgedVersion ?? 1) === announcement.version
    ) {
      ackCount += 1
    }
  }

  const targetCount = targetEmployees.length
  const readPct = targetCount ? Math.round((readCount / targetCount) * 100) : 0
  const ackPct = targetCount ? Math.round((ackCount / targetCount) * 100) : 0
  const pendingAckCount = announcement.requireAcknowledgement
    ? Math.max(0, targetCount - ackCount)
    : 0

  return {
    targetEmployees,
    targetCount,
    readCount,
    readPct,
    ackCount,
    ackPct,
    pendingAckCount,
    unreadEmployees,
  }
}

export function getAudienceSummary(a: Announcement): string {
  if (a.audienceType === 'Org-Wide') return 'Org-Wide'
  const parts = [
    ...a.targetDepartments,
    ...a.targetBranches,
    ...a.targetRoles.map((r) => r.replace('-', ' ')),
  ]
  return parts.length > 0 ? parts.slice(0, 2).join(', ') + (parts.length > 2 ? ` +${parts.length - 2}` : '') : 'Targeted'
}

export function formatAnnouncementCopyText(a: Announcement): string {
  const lines = [
    `[${a.priority.toUpperCase()}] ${a.title}`,
    `Category: ${a.category} | Audience: ${getAudienceSummary(a)}`,
    `Published: ${a.publishAt.slice(0, 10)} (v${a.version})`,
    '',
    a.body.trim(),
  ]
  if (a.requireAcknowledgement) {
    lines.push('', 'Action Required: Please acknowledge this notice inside Ofc360.')
  }
  lines.push('', '— Shared from Ofc360 Noticeboard')
  return lines.join('\n')
}

function csvSafeCell(value: string): string {
  const trimmed = value ?? ''
  const neutralized = /^[=+\-@]/.test(trimmed) ? `'${trimmed}` : trimmed
  return `"${neutralized.replace(/"/g, '""')}"`
}

export function buildReadReportCsv(
  announcement: Announcement,
  employees: Employee[],
  receipts: AnnouncementReceipt[]
): string {
  const receiptMap = new Map(
    receipts
      .filter((r) => r.announcementId === announcement.id)
      .map((r) => [r.employeeId, r])
  )
  const header = ['Employee ID', 'Name', 'Department', 'Branch', 'Status', 'Read At', 'Acknowledged At', 'Reminder Sent']
    .map(csvSafeCell)
    .join(',')

  const rows = employees.map((emp) => {
    const rec = receiptMap.get(emp.id)
    const isAck = rec?.acknowledgedAt && (rec.acknowledgedVersion ?? 1) === announcement.version
    const status = isAck ? 'Acknowledged' : rec?.readAt ? 'Read Only' : 'Unread'
    return [
      emp.id,
      emp.name,
      emp.department,
      emp.location,
      status,
      rec?.readAt ?? '',
      isAck ? rec?.acknowledgedAt ?? '' : '',
      rec?.reminderSentAt ?? '',
    ]
      .map(csvSafeCell)
      .join(',')
  })

  return [header, ...rows].join('\n')
}

export function formatRelativeDate(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  const diffHr = Math.round((Date.now() - d.getTime()) / (1000 * 60 * 60))
  if (diffHr < 0) return `Scheduled ${iso.slice(0, 10)}`
  if (diffHr < 1) return 'Just now'
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDays = Math.floor(diffHr / 24)
  if (diffDays === 1) return 'Yesterday'
  return `${diffDays}d ago`
}
