import type {
  Employee,
  FeedbackRequest,
  FeedbackResponse,
  KeyResult,
  Objective,
  OneOnOneMeeting,
} from '../types/hrms'

export function computeKeyResultProgress(kr: KeyResult): number {
  if (kr.metricType === 'Boolean') {
    return kr.currentValue >= 1 ? 100 : 0
  }
  const span = kr.targetValue - kr.startValue
  if (span === 0) return kr.currentValue >= kr.targetValue ? 100 : 0
  const pct = ((kr.currentValue - kr.startValue) / span) * 100
  return Math.round(Math.max(0, Math.min(100, pct)))
}

export function computeObjectiveProgress(objective: Objective, keyResults: KeyResult[]): number {
  const krs = keyResults.filter((k) => k.objectiveId === objective.id)
  if (krs.length === 0) return objective.status === 'Completed' ? 100 : 0

  const hasWeights = krs.some((k) => typeof k.weightPct === 'number' && k.weightPct > 0)
  if (hasWeights) {
    const totalW = krs.reduce((s, k) => s + (k.weightPct ?? 0), 0) || 1
    const weighted = krs.reduce(
      (s, k) => s + computeKeyResultProgress(k) * ((k.weightPct ?? 0) / totalW),
      0
    )
    return Math.round(Math.max(0, Math.min(100, weighted)))
  }
  const avg = krs.reduce((s, k) => s + computeKeyResultProgress(k), 0) / krs.length
  return Math.round(Math.max(0, Math.min(100, avg)))
}

export function computeParentRollup(
  parentId: string,
  objectives: Objective[],
  keyResults: KeyResult[]
): number {
  const children = objectives.filter((o) => o.parentObjectiveId === parentId)
  if (children.length === 0) {
    const parent = objectives.find((o) => o.id === parentId)
    return parent ? computeObjectiveProgress(parent, keyResults) : 0
  }
  const total = children.reduce(
    (s, c) => s + computeObjectiveProgress(c, keyResults),
    0
  )
  return Math.round(total / children.length)
}

export function mapOkrPctToRating(pct: number): number {
  const rating = 1 + (Math.max(0, Math.min(100, pct)) / 100) * 4
  return Number(rating.toFixed(1))
}

export function computeWeightedReviewScore(
  goalScore: number,
  competencyRatings: Record<string, number>,
  goalWeightPct: number,
  compWeightPct: number
): number {
  const vals = Object.values(competencyRatings).filter((v) => v > 0)
  const compAvg = vals.length > 0 ? vals.reduce((s, v) => s + v, 0) / vals.length : goalScore
  const totalWeight = goalWeightPct + compWeightPct || 100
  const score = (goalScore * goalWeightPct + compAvg * compWeightPct) / totalWeight
  return Number(Math.max(1, Math.min(5, score)).toFixed(2))
}

export interface Safe360Aggregate {
  locked: boolean
  count: number
  needed: number
  averages?: {
    collaboration: number
    execution: number
    clarity: number
    overall: number
  }
  continueThemes?: string[]
  improveThemes?: string[]
}

/** Enforces >= minThreshold responses before sharing anonymized aggregate to protect reviewers. */
export function getSafe360Aggregate(
  request: FeedbackRequest,
  responses: FeedbackResponse[],
  minThreshold = 3
): Safe360Aggregate {
  const relevant = responses.filter((r) => r.requestId === request.id)
  const count = relevant.length
  const effectiveMin = request.anonymousToSubject ? minThreshold : 1

  if (count < effectiveMin) {
    return {
      locked: true,
      count,
      needed: Math.max(0, effectiveMin - count),
    }
  }

  const colAvg = relevant.reduce((s, r) => s + r.ratings.collaboration, 0) / count
  const exeAvg = relevant.reduce((s, r) => s + r.ratings.execution, 0) / count
  const claAvg = relevant.reduce((s, r) => s + r.ratings.clarity, 0) / count
  const overall = (colAvg + exeAvg + claAvg) / 3

  // Deterministically shuffle feedback strings so submission order cannot leak identity
  const shuffle = (arr: string[]) => [...arr].sort((a, b) => a.localeCompare(b))

  return {
    locked: false,
    count,
    needed: 0,
    averages: {
      collaboration: Number(colAvg.toFixed(1)),
      execution: Number(exeAvg.toFixed(1)),
      clarity: Number(claAvg.toFixed(1)),
      overall: Number(overall.toFixed(1)),
    },
    continueThemes: shuffle(relevant.map((r) => r.continueDoing).filter(Boolean)),
    improveThemes: shuffle(relevant.map((r) => r.improveNext).filter(Boolean)),
  }
}

export function build9BoxCellKey(
  rating: number,
  potential: 'Low' | 'Moderate' | 'High' = 'Moderate'
): string {
  const perfBand = rating >= 4.0 ? 'High' : rating >= 3.0 ? 'Core' : 'Low'
  return `${potential}-${perfBand}`
}

function escapeIcs(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
}

function toIcsUtc(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

export function downloadOneOnOneIcs(
  meeting: OneOnOneMeeting,
  manager?: Employee,
  employee?: Employee
): void {
  const endIso = new Date(
    new Date(meeting.scheduledAt).getTime() + meeting.durationMinutes * 60000
  ).toISOString()

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Harchiq Ofc360//Performance 1on1//EN',
    'BEGIN:VEVENT',
    `UID:${meeting.id}@harchiq.com`,
    `DTSTAMP:${toIcsUtc(new Date().toISOString())}`,
    `DTSTART:${toIcsUtc(meeting.scheduledAt)}`,
    `DTEND:${toIcsUtc(endIso)}`,
    `SUMMARY:${escapeIcs(`${meeting.title}: ${manager?.name ?? 'Manager'} & ${employee?.name ?? 'Employee'}`)}`,
    `DESCRIPTION:${escapeIcs('Shared 1:1 check-in agenda & action items tracked inside Ofc360.')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${meeting.id}-1on1.ics`
  a.click()
  URL.revokeObjectURL(url)
}
