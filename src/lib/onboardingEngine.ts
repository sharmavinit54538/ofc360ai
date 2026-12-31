import type {
  OnboardingJourney,
  OnboardingTask,
  OnboardingTemplate,
} from '../types/hrms'

export function maskIdValue(raw: string): string {
  const clean = raw.replace(/\s+/g, '')
  if (clean.length <= 4) return '••••'
  return `••••${clean.slice(-4)}`
}

export function computeJourneyProgress(tasks: OnboardingTask[]): {
  done: number
  total: number
  pct: number
} {
  const total = tasks.length
  if (total === 0) return { done: 0, total: 0, pct: 0 }
  const done = tasks.filter((t) => t.status === 'Done').length
  return { done, total, pct: Math.round((done / total) * 100) }
}

export function instantiateJourneyFromTemplate(
  journey: OnboardingJourney,
  template: OnboardingTemplate
): OnboardingTask[] {
  return template.tasks.map((t, i) => ({
    id: `OBT-${journey.id}-${i + 1}`,
    journeyId: journey.id,
    group: t.group,
    title: t.title,
    dayOffset: t.dayOffset,
    status: 'Pending',
  }))
}

export function downloadOrientationIcs(journey: OnboardingJourney): void {
  const startDate = journey.joiningDate.replace(/-/g, '')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ofc360//Day-1 Orientation//EN',
    'BEGIN:VEVENT',
    `UID:${journey.id}@ofc360.com`,
    `DTSTART:${startDate}T043000Z`,
    `DTEND:${startDate}T060000Z`,
    `SUMMARY:Day-1 Orientation — ${journey.name}`,
    `LOCATION:${journey.branch}`,
    'DESCRIPTION:Welcome to Ofc360! Bring your masked ID verification and meet your buddy at reception.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${journey.id}-day1-orientation.ics`
  a.click()
  URL.revokeObjectURL(url)
}
