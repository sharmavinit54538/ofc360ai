import type {
  CandidateApplication,
  JobRequisition,
  MonthlyHrSnapshot,
  ReportDataset,
  UserRole,
} from '../types/hrms'

export interface AnalyticsFilters {
  dateRange: '30D' | '90D' | '6M'
  branch: string
  department: string
}

export function formatINRCompactShort(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}K`
  return `₹${Math.round(amount)}`
}

export function filterSnapshots(
  snapshots: MonthlyHrSnapshot[],
  filters: AnalyticsFilters
): MonthlyHrSnapshot[] {
  const monthOrder = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026']
  const keepMonths =
    filters.dateRange === '30D'
      ? monthOrder.slice(-1)
      : filters.dateRange === '90D'
      ? monthOrder.slice(-3)
      : monthOrder

  return snapshots.filter((s) => {
    if (!keepMonths.includes(s.month)) return false
    if (filters.branch !== 'All' && s.branch !== filters.branch) return false
    if (filters.department !== 'All' && s.department !== filters.department) return false
    return true
  })
}

export function computeMonthlyTrend(snapshots: MonthlyHrSnapshot[]) {
  const months = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026']
  return months
    .map((month) => {
      const rows = snapshots.filter((s) => s.month === month)
      if (rows.length === 0) return null
      const avgAtt = rows.reduce((a, r) => a + r.avgAttendancePct, 0) / rows.length
      const onTime = rows.reduce((a, r) => a + r.onTimePct, 0) / rows.length
      const basePayroll = rows.reduce((a, r) => a + r.grossPayrollINR, 0)
      const variable = rows.reduce(
        (a, r) => a + r.bonusINR + r.reimbursementsINR,
        0
      )
      const overtime = rows.reduce((a, r) => a + r.overtimeHours, 0)
      const lateCount = rows.reduce((a, r) => a + r.lateCount, 0)
      const exits = rows.reduce((a, r) => a + r.exitsCount, 0)
      return {
        month: month.split(' ')[0],
        fullMonth: month,
        avgAttendancePct: Number(avgAtt.toFixed(1)),
        onTimePct: Number(onTime.toFixed(1)),
        baseLakhs: Number((basePayroll / 100000).toFixed(2)),
        variableLakhs: Number((variable / 100000).toFixed(2)),
        totalPayrollINR: basePayroll + variable,
        overtimeHours: overtime,
        lateCount,
        exits,
      }
    })
    .filter((r): r is NonNullable<typeof r> => Boolean(r))
}

export function forecastPayroll(
  snapshots: MonthlyHrSnapshot[],
  extraHires: number,
  incrementPct: number
) {
  const trend = computeMonthlyTrend(snapshots)
  const latest = trend[trend.length - 1]
  const baseCurrent = latest ? latest.totalPayrollINR : 3950000
  const avgHireMonthlyINR = 145000 // ~17.4L annual avg
  const historyPoints = trend.map((p) => ({
    month: p.month,
    actualLakhs: Number((p.totalPayrollINR / 100000).toFixed(2)),
    forecastLakhs: null as number | null,
  }))

  const futureMonths = ['Jan', 'Feb', 'Mar']
  const forecastPoints = futureMonths.map((m, idx) => {
    const hireRamp = Math.ceil((extraHires * (idx + 1)) / 3)
    const incFactor = 1 + (incrementPct / 100) * ((idx + 1) / 3)
    const projected = baseCurrent * incFactor + hireRamp * avgHireMonthlyINR
    return {
      month: m,
      actualLakhs: null as number | null,
      forecastLakhs: Number((projected / 100000).toFixed(2)),
    }
  })

  if (historyPoints.length > 0 && forecastPoints.length > 0) {
    historyPoints[historyPoints.length - 1].forecastLakhs =
      historyPoints[historyPoints.length - 1].actualLakhs
  }

  return [...historyPoints, ...forecastPoints]
}

export function computeRecruitmentFunnel(candidates: CandidateApplication[]) {
  const stages = [
    'Applied',
    'Screening',
    'Technical Interview',
    'HR / Final',
    'Offer Extended',
    'Hired',
  ] as const

  const stageRank = (s: CandidateApplication['stage']) => {
    if (s === 'Declined') return 4 // reached Offer Extended
    if (s === 'Rejected') return 1
    return stages.indexOf(s as (typeof stages)[number])
  }

  const counts = stages.map((stage, idx) => {
    const count = candidates.filter((c) => stageRank(c.stage) >= idx).length
    return { stage, count }
  })

  return counts.map((item, idx) => {
    const prev = idx === 0 ? item.count : counts[idx - 1].count
    const convPct = prev > 0 ? Math.round((item.count / prev) * 100) : 0
    return { ...item, convPct }
  })
}

export function computeMedianTimeToHire(candidates: CandidateApplication[]): number {
  const days = candidates
    .filter((c) => c.stage === 'Hired' && c.hiredAt)
    .map((c) => {
      const a = new Date(c.appliedAt).getTime()
      const h = new Date(c.hiredAt!).getTime()
      return Math.max(1, Math.round((h - a) / 86400000))
    })
    .sort((a, b) => a - b)

  if (days.length === 0) return 0
  const mid = Math.floor(days.length / 2)
  return days.length % 2 === 0 ? Math.round((days[mid - 1] + days[mid]) / 2) : days[mid]
}

export function computeRequisitionDaysOpen(req: JobRequisition): number {
  return Math.max(1, Math.round((Date.now() - new Date(req.openedAt).getTime()) / 86400000))
}

export interface AnalyticsQueryResult {
  title: string
  narrative: string
  chartType: 'bar' | 'line'
  seriesKey: string
  data: Array<Record<string, string | number>>
  columns: string[]
  followUps: string[]
}

export async function runAnalyticsQueryBackend(
  prompt: string,
  role: UserRole,
  snapshots: MonthlyHrSnapshot[],
  candidates: CandidateApplication[],
  requisitions: JobRequisition[]
): Promise<AnalyticsQueryResult> {
  const lower = prompt.toLowerCase()
  const trend = computeMonthlyTrend(snapshots)

  if (lower.includes('payroll') || lower.includes('burn') || lower.includes('salary')) {
    if (role !== 'hr-admin' && role !== 'executive') {
      return {
        title: 'Compensation Analytics Restricted',
        narrative: 'Payroll burn totals are scoped strictly to HR Admin and Executive roles.',
        chartType: 'bar',
        seriesKey: 'value',
        data: [],
        columns: [],
        followUps: ['Compare department attendance this quarter'],
      }
    }
    const latestMonth = 'Dec 2026'
    const byDept = snapshots
      .filter((s) => s.month === latestMonth)
      .map((s) => ({
        name: s.department.split(' ')[0],
        value: Number((s.grossPayrollINR / 100000).toFixed(2)),
      }))
      .sort((a, b) => b.value - a.value)

    const top = byDept[0]
    return {
      title: 'Department Payroll Burn (₹ Lakhs)',
      narrative: `${top?.name ?? 'Engineering'} leads monthly payroll burn at ₹${top?.value ?? 0}L in Dec 2026.`,
      chartType: 'bar',
      seriesKey: 'value',
      data: byDept,
      columns: ['name', 'value'],
      followUps: ['Show hiring funnel drop-off by stage', 'Flag overtime and late arrival spikes'],
    }
  }

  if (lower.includes('funnel') || lower.includes('hiring') || lower.includes('drop')) {
    const funnel = computeRecruitmentFunnel(candidates).map((f) => ({
      name: f.stage.replace(' Interview', ''),
      value: f.count,
      convPct: f.convPct,
    }))
    return {
      title: 'Candidate Conversion Funnel',
      narrative: `${candidates.length} candidates across ${requisitions.filter((r) => r.status === 'Open').length} open roles. Highest drop occurs between Screening and Technical Interview.`,
      chartType: 'bar',
      seriesKey: 'value',
      data: funnel,
      columns: ['name', 'value', 'convPct'],
      followUps: ['What are our top recruitment sources?', 'Compare department attendance this quarter'],
    }
  }

  if (lower.includes('source')) {
    const sources = ['LinkedIn', 'Naukri', 'Referral', 'Careers Page', 'Campus']
    const data = sources.map((src) => {
      const list = candidates.filter((c) => c.source === src)
      return {
        name: src,
        value: list.length,
        hires: list.filter((c) => c.stage === 'Hired').length,
      }
    })
    return {
      title: 'Candidates by Recruitment Source',
      narrative: 'LinkedIn and Naukri bring the highest candidate volume, while Referral leads conversion quality.',
      chartType: 'bar',
      seriesKey: 'value',
      data,
      columns: ['name', 'value', 'hires'],
      followUps: ['Show hiring funnel drop-off by stage'],
    }
  }

  if (lower.includes('overtime') || lower.includes('late') || lower.includes('spike')) {
    const data = trend.map((t) => ({ name: t.month, value: t.lateCount, overtime: t.overtimeHours }))
    return {
      title: 'Late Arrival & Overtime Trend',
      narrative: 'Sales & Growth drove an uptick in late check-ins and weekend overtime during Nov–Dec 2026.',
      chartType: 'line',
      seriesKey: 'value',
      data,
      columns: ['name', 'value', 'overtime'],
      followUps: ['Compare Jaipur HQ vs Bengaluru attendance'],
    }
  }

  if (lower.includes('jaipur') || lower.includes('bengaluru') || lower.includes('branch')) {
    const branches = ['Jaipur HQ', 'Bengaluru Hub', 'Remote']
    const data = branches.map((b) => {
      const rows = snapshots.filter((s) => s.branch === b && s.month === 'Dec 2026')
      const avg = rows.length
        ? rows.reduce((acc, r) => acc + r.avgAttendancePct, 0) / rows.length
        : 0
      return { name: b, value: Number(avg.toFixed(1)) }
    })
    return {
      title: 'Branch Attendance Comparison (%)',
      narrative: 'Jaipur HQ maintains the strongest in-person attendance rate, followed closely by Bengaluru Hub.',
      chartType: 'bar',
      seriesKey: 'value',
      data,
      columns: ['name', 'value'],
      followUps: ['Flag overtime and late arrival spikes'],
    }
  }

  const data = trend.map((t) => ({ name: t.month, value: t.avgAttendancePct, onTime: t.onTimePct }))
  return {
    title: '6-Month Attendance Trend (%)',
    narrative: `Average attendance sits at ${trend[trend.length - 1]?.avgAttendancePct ?? 94.2}% in Dec 2026 with steady on-time performance across core departments.`,
    chartType: 'line',
    seriesKey: 'value',
    data,
    columns: ['name', 'value', 'onTime'],
    followUps: ['Which department has the highest payroll burn?', 'Show hiring funnel drop-off by stage'],
  }
}

export function getRestrictedColumnsForRole(dataset: ReportDataset, role: UserRole): string[] {
  if (role === 'hr-admin' || role === 'executive') return []
  if (dataset === 'employees') return ['annualCtc']
  if (dataset === 'assets') return ['purchaseCostINR']
  if (dataset === 'recruitment') return ['offerAmountINR']
  return []
}

export function safeCsvEscape(val: unknown): string {
  const s = String(val ?? '')
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s
  return `"${safe.replace(/"/g, '""')}"`
}

export function safeExportCsv(
  filename: string,
  headers: string[],
  rows: Array<Record<string, unknown>>
): void {
  const headLine = headers.map(safeCsvEscape).join(',')
  const body = rows
    .map((row) => headers.map((h) => safeCsvEscape(row[h])).join(','))
    .join('\n')
  const blob = new Blob([`${headLine}\n${body}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
