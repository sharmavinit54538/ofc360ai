import { AlertTriangle, ChevronDown } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useHarchiq } from '../../../data/harchiqStore'
import { forecastPayroll } from '../../../lib/analyticsEngine'
import { daysUntilDate } from '../../../lib/assetUtils'

export default function PredictiveInsightsTab({
  onRunPrompt,
}: {
  onRunPrompt: (prompt: string) => void
}) {
  const { role, monthlySnapshots, assets, softwareLicenses, announcements } = useHarchiq()
  const canViewPayroll = role === 'hr-admin' || role === 'executive'
  const [extraHires, setExtraHires] = useState(2)
  const [incrementPct, setIncrementPct] = useState(6)
  const [showMethod, setShowMethod] = useState(false)

  const forecastData = useMemo(
    () => forecastPayroll(monthlySnapshots, extraHires, incrementPct),
    [monthlySnapshots, extraHires, incrementPct]
  )

  const expiringWarranties = assets.filter((a) => {
    const d = daysUntilDate(a.warrantyExpiry)
    return d >= 0 && d <= 45
  }).length
  const nearFullLicenses = softwareLicenses.filter(
    (l) => l.assignedEmployeeIds.length / Math.max(1, l.totalSeats) >= 0.9
  ).length
  const ackNotices = announcements.filter((a) => a.status === 'Published' && a.requireAcknowledgement).length

  return (
    <div className="space-y-4 p-4">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 text-[11px] font-medium text-[#92400E]">
        Explainable Heuristic Estimates (Demo) · Human Review Required
      </div>

      {/* 1. 90-Day Payroll Burn Forecast */}
      {canViewPayroll && (
        <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h4 className="text-[14px] font-semibold text-[#0D0D0D]">
                90-Day Payroll Burn Forecast (₹ Lakhs)
              </h4>
              <p className="text-[11px] text-[#6E6E6E]">
                Adjust planned hires and avg. increment to preview Jan–Mar 2027 run-rate.
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-[11px] text-[#525252]">
              What-If Planned Hires: <strong className="text-[#0D0D0D]">+{extraHires}</strong>
              <input
                type="range"
                min={0}
                max={10}
                value={extraHires}
                onChange={(e) => setExtraHires(Number(e.target.value))}
                className="mt-1 w-full accent-[#1A63DB]"
              />
            </label>
            <label className="text-[11px] text-[#525252]">
              Avg Increment %: <strong className="text-[#0D0D0D]">{incrementPct}%</strong>
              <input
                type="range"
                min={0}
                max={15}
                value={incrementPct}
                onChange={(e) => setIncrementPct(Number(e.target.value))}
                className="mt-1 w-full accent-[#171717]"
              />
            </label>
          </div>

          <div className="mt-3 h-[210px] w-full min-w-0 rounded-xl border border-[#EDEDED] bg-white p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastData} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                <Area type="monotone" dataKey="actualLakhs" stroke="#0D0D0D" fill="#E5E5E5" name="Actual (₹L)" />
                <Area type="monotone" dataKey="forecastLakhs" stroke="#1A63DB" strokeDasharray="5 4" fill="#DBEAFE" name="Forecast (₹L)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 2. Team Workload / Retention Watchlist */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-[14px] font-semibold text-[#0D0D0D]">
              Cohort Workload & Retention Cues
            </h4>
            <p className="text-[11px] text-[#6E6E6E]">
              Directional heuristic signals — never automated personnel decisions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMethod((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] text-[#525252]"
          >
            How this is calculated
            <ChevronDown className={`h-3 w-3 transition-transform ${showMethod ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {showMethod && (
          <p className="mt-2 rounded-xl bg-[#F9F9F8] p-3 text-[11px] leading-relaxed text-[#525252]">
            Calculated from recent department overtime hours, late check-in deltas, unacknowledged
            policy notices, and historical exits. Confidence band: <strong>Directional</strong>.
          </p>
        )}

        <div className="mt-3 space-y-2 text-[12px]">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5">
            <div>
              <div className="font-medium text-[#0D0D0D]">Sales & Growth · Elevated Workload Cue</div>
              <div className="text-[11px] text-[#6E6E6E]">
                Factors: overtime spike (+10h), late check-ins delta, 1 recent exit · Suggested step: Supportive 1:1 workload check-in
              </div>
            </div>
            <span className="rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[10px] font-medium text-[#B45309]">
              Directional
            </span>
          </div>
        </div>
      </div>

      {/* 3. Cross-Module Operational Anomaly Feed */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <h4 className="mb-3 flex items-center gap-1.5 text-[14px] font-semibold text-[#0D0D0D]">
          <AlertTriangle className="h-4 w-4 text-[#B45309]" /> Operational Anomalies
        </h4>
        <div className="space-y-2 text-[12px]">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] px-3.5 py-2.5">
            <span><strong>{expiringWarranties}</strong> hardware warranties expire within 45 days.</span>
            <button type="button" onClick={() => onRunPrompt('Assets & Inventory')} className="text-[11px] font-medium text-[#1A63DB] hover:underline">
              Inspect Assets →
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] px-3.5 py-2.5">
            <span><strong>{nearFullLicenses}</strong> software license is at 90%+ seat capacity.</span>
            <button type="button" onClick={() => onRunPrompt('software licenses')} className="text-[11px] font-medium text-[#1A63DB] hover:underline">
              Review Licenses →
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] px-3.5 py-2.5">
            <span><strong>{ackNotices}</strong> policy notices still await full acknowledgement.</span>
            <button type="button" onClick={() => onRunPrompt('read tracking')} className="text-[11px] font-medium text-[#1A63DB] hover:underline">
              Send Notice Reminder →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
