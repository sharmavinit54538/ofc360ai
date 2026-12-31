import { Download } from 'lucide-react'
import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useHarchiq } from '../../../data/harchiqStore'
import {
  computeAgentMetrics,
  computeSlaStatus,
  safeExportCsv,
} from '../../../lib/helpdeskEngine'
import AccessRestrictedCard from '../AccessRestrictedCard'

export default function SlaAnalyticsTab() {
  const {
    role,
    setRole,
    helpdeskTickets,
    helpdeskSlaPolicies,
    updateSlaPolicy,
    logSecurityEvent,
  } = useHarchiq()

  if (role !== 'hr-admin' && role !== 'it-admin' && role !== 'executive') {
    return (
      <AccessRestrictedCard
        feature="SLA & Helpdesk Analytics"
        requiredRoles={['hr-admin', 'it-admin', 'executive']}
        onSwitchRole={setRole}
      />
    )
  }

  const nowMs = Date.now()
  const metrics = useMemo(
    () => computeAgentMetrics(helpdeskTickets, helpdeskSlaPolicies, nowMs),
    [helpdeskTickets, helpdeskSlaPolicies, nowMs]
  )

  const categoryData = useMemo(() => {
    const counts = new Map<string, number>()
    for (const t of helpdeskTickets) {
      counts.set(t.category, (counts.get(t.category) ?? 0) + 1)
    }
    return Array.from(counts.entries()).map(([category, count]) => ({
      category: category.replace(' & ', '/').split(' ')[0],
      count,
    }))
  }, [helpdeskTickets])

  const handleExport = () => {
    safeExportCsv(
      ['ID', 'Subject', 'Category', 'Priority', 'Status', 'SLA Health', 'Assignee', 'CSAT'],
      helpdeskTickets.map((t) => {
        const sla = computeSlaStatus(t, helpdeskSlaPolicies, nowMs)
        return [
          t.id,
          t.subject,
          t.category,
          t.priority,
          t.status,
          sla.overallHealth,
          t.assignedToName ?? 'Unassigned',
          t.csatRating ?? '',
        ]
      }),
      'ofc360-helpdesk-sla-report.csv'
    )
    logSecurityEvent('Helpdesk CSV Exported', `Exported ${helpdeskTickets.length} tickets.`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[13px] font-semibold text-[#0D0D0D]">SLA Health & Metrics</div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 text-[12px] font-medium text-[#0D0D0D] hover:border-[#171717]"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Open Tickets</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">{metrics.openCount}</div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">First-Response SLA</div>
          <div className="mt-1 text-[20px] font-semibold text-[#15803D]">
            {metrics.firstResponseSlaPct}%
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Avg Resolution</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">
            {metrics.avgResolutionHours}h
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">CSAT Avg ({metrics.csatCount})</div>
          <div className="mt-1 text-[20px] font-semibold text-[#1A63DB]">
            {metrics.csatAvg > 0 ? `${metrics.csatAvg}/5` : '—'}
          </div>
        </div>
      </div>

      {/* Category Volume Chart */}
      <div className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
          Ticket Volume by Category
        </div>
        <div className="h-[220px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDEDED" vertical={false} />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#1A63DB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Editable SLA Targets */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
          SLA Policy Targets (Business Hours)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EDEDED] text-[11px] text-[#6E6E6E]">
                <th className="py-2 font-medium">Priority</th>
                <th className="py-2 font-medium">First Response (hrs)</th>
                <th className="py-2 font-medium">Resolution (hrs)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {helpdeskSlaPolicies.map((policy) => (
                <tr key={policy.priority}>
                  <td className="py-2.5 font-medium text-[#0D0D0D]">{policy.priority}</td>
                  <td className="py-2.5">
                    <input
                      type="number"
                      min={1}
                      max={72}
                      value={policy.firstResponseBusinessHours}
                      disabled={role === 'executive'}
                      onChange={(e) =>
                        updateSlaPolicy(
                          policy.priority,
                          Math.max(1, Number(e.target.value) || 1),
                          policy.resolutionBusinessHours
                        )
                      }
                      className="w-20 rounded-lg border border-[#E5E5E5] px-2 py-1 text-base disabled:bg-[#F9F9F8] sm:text-sm"
                    />
                  </td>
                  <td className="py-2.5">
                    <input
                      type="number"
                      min={1}
                      max={168}
                      value={policy.resolutionBusinessHours}
                      disabled={role === 'executive'}
                      onChange={(e) =>
                        updateSlaPolicy(
                          policy.priority,
                          policy.firstResponseBusinessHours,
                          Math.max(1, Number(e.target.value) || 1)
                        )
                      }
                      className="w-20 rounded-lg border border-[#E5E5E5] px-2 py-1 text-base disabled:bg-[#F9F9F8] sm:text-sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
