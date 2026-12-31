import type {
  CandidateApplication,
  InterviewRound,
  InterviewScorecard,
  JobRequisition,
} from '../types/hrms'

export function normalizeAndValidateIndianPhone(raw: string): {
  valid: boolean
  normalized: string
} {
  const digits = raw.replace(/\D/g, '')
  let ten = digits
  if (digits.length === 12 && digits.startsWith('91')) ten = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) ten = digits.slice(1)
  if (/^[6-9]\d{9}$/.test(ten)) {
    return { valid: true, normalized: `+91${ten}` }
  }
  return { valid: false, normalized: raw.trim() }
}

export function detectInterviewConflict(
  interviews: InterviewRound[],
  interviewerIds: string[],
  startIso: string,
  durationMinutes: number,
  excludeId?: string
): InterviewRound | null {
  const startMs = new Date(startIso).getTime()
  if (Number.isNaN(startMs) || interviewerIds.length === 0) return null
  const endMs = startMs + durationMinutes * 60000

  for (const round of interviews) {
    if (round.id === excludeId) continue
    if (round.status === 'Cancelled' || round.status === 'No-Show') continue
    const rStart = new Date(round.scheduledStart).getTime()
    const rEnd = rStart + round.durationMinutes * 60000
    const overlaps = startMs < rEnd && rStart < endMs
    if (overlaps && round.interviewerIds.some((id) => interviewerIds.includes(id))) {
      return round
    }
  }
  return null
}

export function computeScorecardAverage(
  scorecards: InterviewScorecard[],
  candidateId: string
): number | null {
  const list = scorecards.filter((s) => s.candidateId === candidateId)
  if (list.length === 0) return null
  const total = list.reduce(
    (sum, s) => sum + (s.roleSkills + s.problemSolving + s.communication + s.cultureAdd) / 4,
    0
  )
  return Number((total / list.length).toFixed(1))
}

export function checkSkillOverlap(
  requiredSkills: string[] = [],
  candidateSkills: string[] = []
): { matched: string[]; missing: string[]; total: number } {
  const norm = new Set(candidateSkills.map((s) => s.trim().toLowerCase()))
  const matched: string[] = []
  const missing: string[] = []
  for (const skill of requiredSkills) {
    if (norm.has(skill.trim().toLowerCase())) matched.push(skill)
    else missing.push(skill)
  }
  return { matched, missing, total: requiredSkills.length }
}

export function findDuplicateCandidate(
  candidates: CandidateApplication[],
  requisitionId: string,
  email: string,
  phoneE164: string
): CandidateApplication | null {
  const eNorm = email.trim().toLowerCase()
  const pNorm = phoneE164.replace(/\D/g, '')
  return (
    candidates.find((c) => {
      if (c.requisitionId !== requisitionId) return false
      const sameEmail = eNorm && c.email?.toLowerCase() === eNorm
      const samePhone = pNorm && c.phoneE164?.replace(/\D/g, '') === pNorm
      return Boolean(sameEmail || samePhone)
    }) ?? null
  )
}

function escapeIcsText(val: string): string {
  return val
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
}

function toIcsTimestamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
}

export function generateIcsContent(
  interview: InterviewRound,
  candidate: CandidateApplication,
  requisition: JobRequisition
): string {
  const endIso = new Date(
    new Date(interview.scheduledStart).getTime() + interview.durationMinutes * 60000
  ).toISOString()

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Harchiq Ofc360//ATS Interview Invite//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${interview.id}@harchiq.com`,
    `DTSTAMP:${toIcsTimestamp(new Date().toISOString())}`,
    `DTSTART:${toIcsTimestamp(interview.scheduledStart)}`,
    `DTEND:${toIcsTimestamp(endIso)}`,
    `SUMMARY:${escapeIcsText(`${interview.roundTitle}: ${candidate.name} (${requisition.title})`)}`,
    `DESCRIPTION:${escapeIcsText(`Interview Mode: ${interview.mode}\nCandidate: ${candidate.name}\nRole: ${requisition.title}\nLocation/Link: ${interview.meetingLinkOrRoom}`)}`,
    `LOCATION:${escapeIcsText(interview.branch ? `${interview.branch} — ${interview.meetingLinkOrRoom}` : interview.meetingLinkOrRoom)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return lines.join('\r\n')
}

export function downloadIcsFile(
  interview: InterviewRound,
  candidate: CandidateApplication,
  requisition: JobRequisition
): void {
  const content = generateIcsContent(interview, candidate, requisition)
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${interview.id}-${candidate.name.replace(/\s+/g, '-').toLowerCase()}.ics`
  a.click()
  URL.revokeObjectURL(url)
}

export function buildPoliteRejectionTemplate(
  candidate: CandidateApplication,
  requisition: JobRequisition
): string {
  return `Hi ${candidate.name},\n\nThank you for taking the time to speak with our team regarding the ${requisition.title} role at Harchiq.\n\nWhile we were impressed with your background, we have decided to move forward with other candidates whose experience aligns more closely with our current priorities. We will keep your profile on file for relevant future openings with your consent.\n\nWe wish you the very best in your career ahead.\n\nWarm regards,\nPeople & HR Team, Harchiq`
}

export function daysSince(isoDate: string): number {
  const ms = Date.now() - new Date(isoDate).getTime()
  return Math.max(0, Math.floor(ms / 86400000))
}
