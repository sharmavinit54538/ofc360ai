import type {
  ClearanceDepartment,
  ClearanceTask,
  ExitInterviewResponse,
  UserRole,
} from '../types/hrms'

export function computeNoticeLastWorkingDay(resignationDate: string, noticeDays: number): string {
  const d = new Date(resignationDate)
  if (Number.isNaN(d.getTime())) return resignationDate
  d.setDate(d.getDate() + noticeDays)
  return d.toISOString().slice(0, 10)
}

export interface ClearanceProgress {
  total: number
  completed: number
  mandatoryTotal: number
  mandatoryDone: number
  pct: number
  blockingCount: number
  byDepartment: Record<ClearanceDepartment, { total: number; done: number }>
}

const DEPARTMENTS: ClearanceDepartment[] = [
  'IT & Security',
  'Assets',
  'Manager / KT',
  'Finance',
  'HR & Admin',
]

export function computeClearanceProgress(tasks: ClearanceTask[]): ClearanceProgress {
  const total = tasks.length
  const completed = tasks.filter((t) => t.status === 'Completed' || t.status === 'Waived').length
  const mandatoryTasks = tasks.filter((t) => t.mandatory)
  const mandatoryTotal = mandatoryTasks.length
  const mandatoryDone = mandatoryTasks.filter(
    (t) => t.status === 'Completed' || t.status === 'Waived'
  ).length
  const blockingCount = mandatoryTotal - mandatoryDone
  const pct = total === 0 ? 100 : Math.round((completed / total) * 100)

  const byDepartment = DEPARTMENTS.reduce((acc, dept) => {
    const subset = tasks.filter((t) => t.department === dept)
    const done = subset.filter((t) => t.status === 'Completed' || t.status === 'Waived').length
    acc[dept] = { total: subset.length, done }
    return acc
  }, {} as Record<ClearanceDepartment, { total: number; done: number }>)

  return { total, completed, mandatoryTotal, mandatoryDone, pct, blockingCount, byDepartment }
}

export function getDaysRemaining(lwdIso?: string): number | null {
  if (!lwdIso) return null
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(lwdIso)
  target.setHours(0, 0, 0, 0)
  if (Number.isNaN(target.getTime())) return null
  return Math.round((target.getTime() - today.getTime()) / 86400000)
}

export interface SafeExitAnalytics {
  locked: boolean
  count: number
  needed: number
  reasons: { reason: string; count: number }[]
  avgRatings?: {
    roleClarity: number
    managerSupport: number
    growthOpportunities: number
    compensationFairness: number
    workEnvironment: number
  }
  recommendYesPct?: number
}

export function getSafeExitAnalytics(
  responses: ExitInterviewResponse[],
  role: UserRole,
  department?: string,
  minThreshold = 3
): SafeExitAnalytics {
  const scoped =
    role === 'manager' && department
      ? responses.filter((r) => r.department === department)
      : responses

  const count = scoped.length
  if (role === 'manager' && count < minThreshold) {
    return {
      locked: true,
      count,
      needed: Math.max(0, minThreshold - count),
      reasons: [],
    }
  }
  if (count === 0) {
    return { locked: false, count: 0, needed: 0, reasons: [] }
  }

  const reasonMap = new Map<string, number>()
  scoped.forEach((r) => {
    reasonMap.set(r.primaryReason, (reasonMap.get(r.primaryReason) ?? 0) + 1)
  })
  const reasons = Array.from(reasonMap.entries()).map(([reason, c]) => ({ reason, count: c }))

  const avg = (fn: (r: ExitInterviewResponse) => number) =>
    Number((scoped.reduce((s, r) => s + fn(r), 0) / count).toFixed(1))

  const recYes = scoped.filter((r) => r.wouldRecommend === 'Yes').length

  return {
    locked: false,
    count,
    needed: 0,
    reasons,
    avgRatings: {
      roleClarity: avg((r) => r.ratings.roleClarity),
      managerSupport: avg((r) => r.ratings.managerSupport),
      growthOpportunities: avg((r) => r.ratings.growthOpportunities),
      compensationFairness: avg((r) => r.ratings.compensationFairness),
      workEnvironment: avg((r) => r.ratings.workEnvironment),
    },
    recommendYesPct: Math.round((recYes / count) * 100),
  }
}
