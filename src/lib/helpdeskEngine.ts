import type {
  HelpdeskKbArticle,
  HelpdeskSlaPolicy,
  HelpdeskTicket,
} from '../types/hrms'

export type SlaHealth = 'On Track' | 'At Risk' | 'Breached' | 'Met'

export interface TicketSlaResult {
  firstResponseHealth: SlaHealth
  resolutionHealth: SlaHealth
  overallHealth: SlaHealth
  firstResponseRemainingHrs: number
  resolutionRemainingHrs: number
  firstResponseTargetHrs: number
  resolutionTargetHrs: number
}

function elapsedHours(fromIso: string, toMs: number): number {
  const fromMs = new Date(fromIso).getTime()
  if (Number.isNaN(fromMs)) return 0
  return Math.max(0, (toMs - fromMs) / (1000 * 60 * 60))
}

export function computeSlaStatus(
  ticket: HelpdeskTicket,
  policies: HelpdeskSlaPolicy[],
  nowMs: number = Date.now()
): TicketSlaResult {
  const policy = policies.find((p) => p.priority === ticket.priority) ?? {
    priority: ticket.priority,
    firstResponseBusinessHours: 8,
    resolutionBusinessHours: 24,
  }

  const frTarget = policy.firstResponseBusinessHours
  const resTarget = policy.resolutionBusinessHours

  // First response SLA
  let firstResponseHealth: SlaHealth
  let frElapsed: number
  if (ticket.firstResponseAt) {
    frElapsed = elapsedHours(ticket.createdAt, new Date(ticket.firstResponseAt).getTime())
    firstResponseHealth = frElapsed <= frTarget ? 'Met' : 'Breached'
  } else {
    frElapsed = elapsedHours(ticket.createdAt, nowMs)
    if (frElapsed > frTarget) firstResponseHealth = 'Breached'
    else if (frElapsed >= frTarget * 0.75) firstResponseHealth = 'At Risk'
    else firstResponseHealth = 'On Track'
  }

  // Resolution SLA
  let resolutionHealth: SlaHealth
  let resElapsed: number
  if (ticket.status === 'Resolved' || ticket.status === 'Closed') {
    const endMs = ticket.resolvedAt ? new Date(ticket.resolvedAt).getTime() : nowMs
    resElapsed = elapsedHours(ticket.createdAt, endMs)
    resolutionHealth = resElapsed <= resTarget ? 'Met' : 'Breached'
  } else {
    resElapsed = elapsedHours(ticket.createdAt, nowMs)
    if (resElapsed > resTarget) resolutionHealth = 'Breached'
    else if (resElapsed >= resTarget * 0.75) resolutionHealth = 'At Risk'
    else resolutionHealth = 'On Track'
  }

  const activeHealths = [firstResponseHealth, resolutionHealth]
  let overallHealth: SlaHealth = 'On Track'
  if (activeHealths.includes('Breached')) overallHealth = 'Breached'
  else if (activeHealths.includes('At Risk')) overallHealth = 'At Risk'
  else if (firstResponseHealth === 'Met' && resolutionHealth === 'Met') overallHealth = 'Met'

  return {
    firstResponseHealth,
    resolutionHealth,
    overallHealth,
    firstResponseRemainingHrs: Number((frTarget - frElapsed).toFixed(1)),
    resolutionRemainingHrs: Number((resTarget - resElapsed).toFixed(1)),
    firstResponseTargetHrs: frTarget,
    resolutionTargetHrs: resTarget,
  }
}

export function matchFaqSuggestions(
  query: string,
  articles: HelpdeskKbArticle[],
  limit = 2
): HelpdeskKbArticle[] {
  const clean = query.trim().toLowerCase()
  if (clean.length < 3) return []
  const tokens = clean.split(/\s+/).filter((t) => t.length >= 2)
  if (tokens.length === 0) return []

  const scored = articles
    .map((article) => {
      const hay = `${article.title} ${article.summary} ${article.tags.join(' ')} ${article.category}`.toLowerCase()
      let score = 0
      if (hay.includes(clean)) score += 5
      for (const tok of tokens) {
        if (hay.includes(tok)) score += 1
      }
      return { article, score }
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)

  return scored.slice(0, limit).map((s) => s.article)
}

export interface HelpdeskMetrics {
  openCount: number
  atRiskCount: number
  breachedCount: number
  firstResponseSlaPct: number
  avgResolutionHours: number
  csatAvg: number
  csatCount: number
}

export function computeAgentMetrics(
  tickets: HelpdeskTicket[],
  policies: HelpdeskSlaPolicy[],
  nowMs: number = Date.now()
): HelpdeskMetrics {
  const openTickets = tickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed')
  let atRiskCount = 0
  let breachedCount = 0
  let frMetCount = 0

  for (const t of tickets) {
    const sla = computeSlaStatus(t, policies, nowMs)
    if (t.status !== 'Resolved' && t.status !== 'Closed') {
      if (sla.overallHealth === 'At Risk') atRiskCount += 1
      if (sla.overallHealth === 'Breached') breachedCount += 1
    }
    if (sla.firstResponseHealth === 'Met' || sla.firstResponseHealth === 'On Track') {
      frMetCount += 1
    }
  }

  const resolvedWithTime = tickets.filter(
    (t) => (t.status === 'Resolved' || t.status === 'Closed') && t.resolvedAt
  )
  const avgResolutionHours =
    resolvedWithTime.length === 0
      ? 0
      : Number(
          (
            resolvedWithTime.reduce(
              (acc, t) => acc + elapsedHours(t.createdAt, new Date(t.resolvedAt!).getTime()),
              0
            ) / resolvedWithTime.length
          ).toFixed(1)
        )

  const rated = tickets.filter((t) => typeof t.csatRating === 'number')
  const csatAvg =
    rated.length === 0
      ? 0
      : Number((rated.reduce((acc, t) => acc + (t.csatRating ?? 0), 0) / rated.length).toFixed(1))

  return {
    openCount: openTickets.length,
    atRiskCount,
    breachedCount,
    firstResponseSlaPct:
      tickets.length === 0 ? 100 : Math.round((frMetCount / tickets.length) * 100),
    avgResolutionHours,
    csatAvg,
    csatCount: rated.length,
  }
}

function escapeCsvCell(raw: unknown): string {
  const s = String(raw ?? '')
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  const escaped = neutralized.replace(/"/g, '""')
  return `"${escaped}"`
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
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function isSensitiveGovernanceQuery(text: string): boolean {
  const lower = text.toLowerCase()
  return ['posh', 'harassment', 'whistleblower', 'sexual', 'bribe', 'fraud', 'retaliation', 'pocso'].some(
    (k) => lower.includes(k)
  )
}
