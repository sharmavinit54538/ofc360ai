import type {
  LeaveRequest,
  RosterAssignment,
  ShiftTemplate,
  WeeklyTimesheet,
} from '../types/hrms'

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export interface RosterConflict {
  employeeId: string
  date: string
  message: string
}

export function detectRosterConflicts(
  roster: RosterAssignment[],
  templates: ShiftTemplate[],
  leaves: LeaveRequest[]
): RosterConflict[] {
  const conflicts: RosterConflict[] = []
  const tplMap = new Map(templates.map((t) => [t.id, t]))

  for (const assign of roster) {
    if (assign.shiftTemplateId === 'OFF') continue
    const onApprovedLeave = leaves.some(
      (l) =>
        l.employeeId === assign.employeeId &&
        l.status === 'Approved' &&
        assign.date >= l.startDate &&
        assign.date <= l.endDate
    )
    if (onApprovedLeave) {
      conflicts.push({
        employeeId: assign.employeeId,
        date: assign.date,
        message: 'Assigned shift overlaps approved leave.',
      })
    }

    // Rest gap check against previous day
    const prevDate = new Date(assign.date)
    prevDate.setDate(prevDate.getDate() - 1)
    const prevIso = prevDate.toISOString().slice(0, 10)
    const prevAssign = roster.find(
      (r) => r.employeeId === assign.employeeId && r.date === prevIso && r.shiftTemplateId !== 'OFF'
    )
    if (prevAssign) {
      const prevTpl = tplMap.get(prevAssign.shiftTemplateId)
      const currTpl = tplMap.get(assign.shiftTemplateId)
      if (prevTpl && currTpl) {
        const prevEnd = parseMinutes(prevTpl.endTime)
        const currStart = parseMinutes(currTpl.startTime)
        const restMinutes =
          prevTpl.isNightShift ? currStart - prevEnd : 24 * 60 - prevEnd + currStart
        if (restMinutes >= 0 && restMinutes < 600) {
          conflicts.push({
            employeeId: assign.employeeId,
            date: assign.date,
            message: `Rest gap under 10h (${Math.round(restMinutes / 60)}h).`,
          })
        }
      }
    }
  }
  return conflicts
}

export function computeTimesheetTotals(ts: WeeklyTimesheet): {
  billable: number
  nonBillable: number
  total: number
  overtimeHours: number
} {
  let billable = 0
  let nonBillable = 0
  for (const row of ts.rows) {
    const sum = row.hoursMonSun.reduce((a, b) => a + b, 0)
    if (row.billable) billable += sum
    else nonBillable += sum
  }
  const total = Number((billable + nonBillable).toFixed(1))
  const overtimeHours = Math.max(0, Number((total - 40).toFixed(1)))
  return {
    billable: Number(billable.toFixed(1)),
    nonBillable: Number(nonBillable.toFixed(1)),
    total,
    overtimeHours,
  }
}

export function computeOvertimeMinutes(workedMinutes: number, scheduledMinutes = 480): number {
  return Math.max(0, Math.round(workedMinutes - scheduledMinutes))
}

export function safeExportCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): void {
  const esc = (v: string | number | boolean | null | undefined) => {
    let s = v === null || v === undefined ? '' : String(v)
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
    return `"${s.replace(/"/g, '""')}"`
  }
  const csv = [headers.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
