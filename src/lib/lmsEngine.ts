import type {
  EmployeeSkillRating,
  LearningPath,
  LearningStipendRequest,
  LmsCourse,
  LmsEnrollment,
  SkillDefinition,
} from '../types/hrms'

export function computeSkillGaps(
  skills: SkillDefinition[],
  ratings: EmployeeSkillRating[],
  employeeId?: string
): Array<{
  skill: SkillDefinition
  currentLevel: number
  gap: number
  verified: boolean
}> {
  const scoped = employeeId
    ? ratings.filter((r) => r.employeeId === employeeId)
    : ratings

  return skills.map((skill) => {
    const matches = scoped.filter((r) => r.skillId === skill.id)
    const currentLevel =
      matches.length === 0
        ? 0
        : Number(
            (matches.reduce((acc, r) => acc + r.level, 0) / matches.length).toFixed(1)
          )
    const verified = matches.length > 0 && matches.every((r) => r.verified)
    const gap = Number(Math.max(0, skill.targetLevel - currentLevel).toFixed(1))
    return { skill, currentLevel, gap, verified }
  })
}

export function computePathProgress(
  path: LearningPath,
  courses: LmsCourse[],
  enrollments: LmsEnrollment[],
  employeeId: string
): { completedCourses: number; totalCourses: number; pct: number } {
  const totalCourses = path.courseIds.length
  if (totalCourses === 0) return { completedCourses: 0, totalCourses: 0, pct: 0 }

  let completedCourses = 0
  for (const cid of path.courseIds) {
    const course = courses.find((c) => c.id === cid)
    const enr = enrollments.find((e) => e.courseId === cid && e.employeeId === employeeId)
    if (course && enr && enr.completedCheckpoints.length >= course.checkpoints.length) {
      completedCourses += 1
    }
  }
  return {
    completedCourses,
    totalCourses,
    pct: Math.round((completedCourses / totalCourses) * 100),
  }
}

export function computeLearningBudgetRemaining(
  annualCapINR: number,
  requests: LearningStipendRequest[],
  employeeId: string
): { capINR: number; approvedINR: number; pendingINR: number; remainingINR: number } {
  const mine = requests.filter((r) => r.employeeId === employeeId)
  const approvedINR = mine
    .filter((r) => r.status === 'Approved')
    .reduce((s, r) => s + r.amountINR, 0)
  const pendingINR = mine
    .filter((r) => r.status === 'Pending Manager')
    .reduce((s, r) => s + r.amountINR, 0)
  return {
    capINR: annualCapINR,
    approvedINR,
    pendingINR,
    remainingINR: Math.max(0, annualCapINR - approvedINR),
  }
}

export function daysUntilExpiry(expiryDate?: string, todayIso = '2026-12-31'): number | null {
  if (!expiryDate) return null
  const todayMs = new Date(`${todayIso}T00:00:00`).getTime()
  const expMs = new Date(`${expiryDate}T00:00:00`).getTime()
  if (Number.isNaN(expMs)) return null
  return Math.round((expMs - todayMs) / (1000 * 60 * 60 * 24))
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
