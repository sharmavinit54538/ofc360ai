import { ArrowRight, Sparkles } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useHarchiq } from '../../../data/harchiqStore'
import { runAnalyticsQueryBackend, type AnalyticsQueryResult } from '../../../lib/analyticsEngine'

const STARTER_PROMPTS = [
  'Compare department attendance this quarter',
  'Which department has the highest payroll burn?',
  'Show hiring funnel drop-off by stage',
  'What are our top recruitment sources?',
  'Flag overtime and late arrival spikes',
  'Compare Jaipur HQ vs Bengaluru attendance',
]

interface AiAnalyticsCenterTabProps {
  initialQuery?: string
  onOpenReports: () => void
}

export default function AiAnalyticsCenterTab({
  initialQuery,
  onOpenReports,
}: AiAnalyticsCenterTabProps) {
  const {
    role,
    monthlySnapshots,
    candidates,
    jobRequisitions,
    analyticsHistory,
    addAnalyticsHistoryItem,
  } = useHarchiq()

  const [query, setQuery] = useState(initialQuery ?? '')
  const [result, setResult] = useState<AnalyticsQueryResult | null>(null)
  const [showNumbers, setShowNumbers] = useState(false)

  const runPrompt = async (promptText: string) => {
    const clean = promptText.trim()
    if (!clean) return
    const res = await runAnalyticsQueryBackend(
      clean,
      role,
      monthlySnapshots,
      candidates,
      jobRequisitions
    )
    setResult(res)
    setShowNumbers(false)
    addAnalyticsHistoryItem(clean, res.title)
  }

  useEffect(() => {
    if (initialQuery) {
      void runPrompt(initialQuery)
    } else {
      void runPrompt('Compare department attendance this quarter')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery, role])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void runPrompt(query)
  }

  const visibleChips = STARTER_PROMPTS.filter((p) => {
    if ((role === 'manager' || role === 'it-admin') && p.toLowerCase().includes('payroll')) {
      return false
    }
    return true
  })

  return (
    <div className="space-y-4 p-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#1A63DB]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask your HR data... (e.g., hiring funnel, payroll burn)"
            className="w-full rounded-full border border-[#E5E5E5] bg-[#FAFAFA] py-2 pl-9 pr-4 text-base sm:text-[13px] focus:border-[#1A63DB] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#1A63DB] px-5 text-[12px] font-medium text-white hover:bg-[#1554BE] sm:min-h-[36px]"
        >
          Analyze
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {visibleChips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              setQuery(chip)
              void runPrompt(chip)
            }}
            className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] text-[#525252] transition-colors hover:border-[#171717] hover:text-[#0D0D0D]"
          >
            {chip}
          </button>
        ))}
      </div>

      {result && (
        <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="text-[14px] font-semibold text-[#0D0D0D]">{result.title}</h4>
              <p className="mt-1 text-[12px] leading-relaxed text-[#525252]">{result.narrative}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {result.data.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowNumbers((v) => !v)}
                  className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
                >
                  {showNumbers ? 'Hide numbers' : 'Show numbers'}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenReports}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
              >
                Reports Builder <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>

          {result.data.length > 0 && (
            <div className="mt-4 h-[210px] w-full min-w-0 rounded-xl border border-[#EDEDED] bg-white p-2 sm:h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                {result.chartType === 'line' ? (
                  <LineChart data={result.data} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFEFEF" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 12 }} />
                    <Line type="monotone" dataKey={result.seriesKey} stroke="#1A63DB" strokeWidth={2.2} dot={{ r: 3.5, fill: '#1A63DB' }} />
                  </LineChart>
                ) : (
                  <BarChart data={result.data} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFEFEF" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 12 }} />
                    <Bar dataKey={result.seriesKey} fill="#1A63DB" radius={[6, 6, 0, 0]} maxBarSize={42} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          )}

          {showNumbers && result.data.length > 0 && (
            <div className="mt-3 overflow-x-auto rounded-xl border border-[#EDEDED] bg-white">
              <table className="w-full border-collapse text-left text-[12px]">
                <thead className="border-b border-[#EDEDED] bg-[#FAFAFA] text-[11px] font-medium text-[#6E6E6E]">
                  <tr>
                    {result.columns.map((col) => (
                      <th key={col} className="px-3 py-2 capitalize">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F4]">
                  {result.data.map((row, idx) => (
                    <tr key={idx}>
                      {result.columns.map((col) => (
                        <td key={col} className="px-3 py-2 tabular-nums text-[#0D0D0D]">{row[col]}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {analyticsHistory.length > 1 && (
        <div className="text-[11px] text-[#8E8E8E]">
          Recent: {analyticsHistory.slice(0, 3).map((h) => h.title).join(' · ')}
        </div>
      )}

      <p className="text-[11px] text-[#8E8E8E]">
        Computed locally from live workspace records (demo analytics engine)
      </p>
    </div>
  )
}
