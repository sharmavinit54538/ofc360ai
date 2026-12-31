import type {
  ComplianceTraining,
  Employee,
  GovernancePolicy,
  PolicyAcknowledgement,
  PoshCaseRecord,
  PulseSurvey,
  TrainingCompletion,
} from '../types/hrms'

export function computePolicyAckStats(
  policy: GovernancePolicy,
  employees: Employee[],
  acks: PolicyAcknowledgement[]
): { acked: number; total: number; pct: number } {
  const total = employees.length || 1
  const acked = employees.filter((e) =>
    acks.some(
      (a) =>
        a.policyId === policy.id &&
        a.employeeId === e.id &&
        a.version >= policy.version
    )
  ).length
  return { acked, total: employees.length, pct: Math.round((acked / total) * 100) }
}

export function computeTrainingStats(
  training: ComplianceTraining,
  employees: Employee[],
  completions: TrainingCompletion[]
): { completed: number; total: number; pct: number } {
  const total = employees.length || 1
  const completed = employees.filter((e) =>
    completions.some(
      (c) => c.trainingId === training.id && c.employeeId === e.id && c.passed
    )
  ).length
  return { completed, total: employees.length, pct: Math.round((completed / total) * 100) }
}

export function gradeQuizSubmission(
  training: ComplianceTraining,
  answers: Record<string, number>
): { scorePct: number; passed: boolean; correct: number; total: number } {
  const total = training.questions.length || 1
  let correct = 0
  for (const q of training.questions) {
    if (answers[q.id] === q.correctIndex) correct += 1
  }
  const scorePct = Math.round((correct / total) * 100)
  return { scorePct, passed: scorePct >= training.passScorePct, correct, total: training.questions.length }
}

/** Generates a 10-char unambiguous uppercase tracking code (no 0/O/1/I). */
export function generateTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let part1 = ''
  let part2 = ''
  for (let i = 0; i < 4; i++) {
    part1 += chars[Math.floor(Math.random() * chars.length)]
    part2 += chars[Math.floor(Math.random() * chars.length)]
  }
  return `ETH-${part1}-${part2}`
}

export function computeEnpsScore(scores: number[]): number {
  if (scores.length === 0) return 0
  const promoters = scores.filter((s) => s >= 9).length
  const detractors = scores.filter((s) => s <= 6).length
  return Math.round(((promoters - detractors) / scores.length) * 100)
}

export interface SafeSurveyAggregate {
  locked: boolean
  count: number
  needed: number
  enps?: number
  avgSafety?: number
  avgBelonging?: number
  comments?: string[]
}

export function getSafeSurveyAggregate(
  survey: PulseSurvey,
  departmentFilter?: string
): SafeSurveyAggregate {
  const subset =
    departmentFilter && departmentFilter !== 'All'
      ? survey.responses.filter((r) => r.department === departmentFilter)
      : survey.responses

  if (subset.length < survey.anonymityThreshold) {
    return {
      locked: true,
      count: subset.length,
      needed: Math.max(0, survey.anonymityThreshold - subset.length),
    }
  }

  const enps = computeEnpsScore(subset.map((r) => r.enps))
  const avgSafety = Number(
    (subset.reduce((s, r) => s + r.safety, 0) / subset.length).toFixed(1)
  )
  const avgBelonging = Number(
    (subset.reduce((s, r) => s + r.belonging, 0) / subset.length).toFixed(1)
  )
  const comments = subset
    .map((r) => r.comment?.trim())
    .filter((c): c is string => Boolean(c))
    .sort((a, b) => a.localeCompare(b))

  return { locked: false, count: subset.length, needed: 0, enps, avgSafety, avgBelonging, comments }
}

/** Strips all names/identities/descriptions — strictly aggregate annual POSH totals. */
export function computePoshAggregateSummary(cases: PoshCaseRecord[], year = 2026) {
  const inYear = cases.filter((c) => c.submittedAt.startsWith(String(year)))
  const disposed = inYear.filter((c) => c.status === 'Closed').length
  const pendingOver90 = inYear.filter((c) => {
    if (c.status === 'Closed') return false
    const days = Math.floor((Date.now() - new Date(c.submittedAt).getTime()) / 86400000)
    return days > 90
  }).length
  return {
    year,
    received: inYear.length,
    disposed,
    pending: inYear.length - disposed,
    pendingOver90,
  }
}
