import type {
  Employee,
  HolidayEntry,
  LeavePolicyRule,
  LeaveRequest,
} from '../types/hrms'

export interface LeaveDayBreakdown {
  workingDays: number
  weekendDays: number
  holidayDays: number
  sandwichDays: number
  totalDeductible: number
}

export function calculateLeaveDays(
  startDate: string,
  endDate: string,
  halfDaySlot: 'Full Day' | 'First Half' | 'Second Half',
  holidays: HolidayEntry[],
  branch: string,
  sandwichRuleEnabled: boolean
): LeaveDayBreakdown {
  const start = new Date(startDate)
  const end = new Date(endDate)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return { workingDays: 0, weekendDays: 0, holidayDays: 0, sandwichDays: 0, totalDeductible: 0 }
  }

  if (startDate === endDate && halfDaySlot !== 'Full Day') {
    return { workingDays: 0.5, weekendDays: 0, holidayDays: 0, sandwichDays: 0, totalDeductible: 0.5 }
  }

  const holidaySet = new Set(
    holidays
      .filter((h) => !h.restricted && (h.branch === 'All' || h.branch === branch))
      .map((h) => h.date)
  )

  let workingDays = 0
  let weekendDays = 0
  let holidayDays = 0

  const cursor = new Date(start)
  while (cursor <= end) {
    const dow = cursor.getDay()
    const iso = cursor.toISOString().slice(0, 10)
    if (dow === 0 || dow === 6) {
      weekendDays += 1
    } else if (holidaySet.has(iso)) {
      holidayDays += 1
    } else {
      workingDays += 1
    }
    cursor.setDate(cursor.getDate() + 1)
  }

  const sandwichDays =
    sandwichRuleEnabled && workingDays >= 2 ? weekendDays : 0

  return {
    workingDays,
    weekendDays,
    holidayDays,
    sandwichDays,
    totalDeductible: workingDays + sandwichDays,
  }
}

export function checkOverlapConflicts(
  employees: Employee[],
  leaveRequests: LeaveRequest[],
  employee: Employee,
  startDate: string,
  endDate: string
): { overlappingCount: number; deptSize: number; pct: number; isHighOverlap: boolean } {
  const deptStaff = employees.filter((e) => e.department === employee.department)
  const deptIds = new Set(deptStaff.map((e) => e.id))
  const sMs = new Date(startDate).getTime()
  const eMs = new Date(endDate).getTime()
  if (Number.isNaN(sMs) || Number.isNaN(eMs)) {
    return { overlappingCount: 0, deptSize: deptStaff.length, pct: 0, isHighOverlap: false }
  }

  const overlappingIds = new Set<string>()
  for (const req of leaveRequests) {
    if (req.status === 'Rejected' || req.employeeId === employee.id) continue
    if (!deptIds.has(req.employeeId)) continue
    const rs = new Date(req.startDate).getTime()
    const re = new Date(req.endDate).getTime()
    if (sMs <= re && rs <= eMs) overlappingIds.add(req.employeeId)
  }

  const overlappingCount = overlappingIds.size
  const deptSize = deptStaff.length || 1
  const pct = Math.round((overlappingCount / deptSize) * 100)
  return { overlappingCount, deptSize, pct, isHighOverlap: pct >= 30 }
}

export function applyMonthlyAccrual(
  policies: LeavePolicyRule[]
): { code: LeavePolicyRule['code']; amount: number }[] {
  return policies
    .filter((p) => p.accrualCadence === 'Monthly' && p.annualQuota > 0)
    .map((p) => ({
      code: p.code,
      amount: Number((p.annualQuota / 12).toFixed(2)),
    }))
}

export function computeCompOffExpiry(workedDate: string, expiryDays = 60): string {
  const d = new Date(workedDate)
  if (Number.isNaN(d.getTime())) return workedDate
  d.setDate(d.getDate() + expiryDays)
  return d.toISOString().slice(0, 10)
}
