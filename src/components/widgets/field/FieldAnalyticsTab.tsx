import { Download, ShieldCheck } from 'lucide-react'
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
import { computeOutcomeFunnel, safeExportCsv } from '../../../lib/fieldVisitEngine'
import AccessRestrictedCard from '../AccessRestrictedCard'

export default function FieldAnalyticsTab() {
  const { role, setRole, fieldVisits, logSecurityEvent } = useHarchiq()

  if (role === 'employee' || role === 'it-admin') {
    return (
      <AccessRestrictedCard
        feature="Field Sales Analytics"
        requiredRoles={['manager', 'hr-admin', 'executive']}
        onSwitchRole={setRole}
      />
    )
  }

  const outcomeData = useMemo(() => computeOutcomeFunnel(fieldVisits), [fieldVisits])
  const completedCount = fieldVisits.filter((v) => v.status === 'Completed').length

  const handleExport = () => {
    safeExportCsv(
      ['ID', 'Client', 'Rep', 'Date', 'Status', 'Check-In', 'Check-Out', 'Outcome'],
      fieldVisits.map((v) => [
        v.id,
        v.clientName,
        v.repName,
        v.date,
        v.status,
        v.checkInTime ?? '',
        v.checkOutTime ?? '',
        v.outcome ?? '',
      ]),
      'ofc360-field-visits.csv'
    )
    logSecurityEvent('Field Visits CSV Exported', `Exported ${fieldVisits.length} visit records.`)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 text-[12px] text-[#15803D]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          Shift-hours explicit check-ins only. Continuous personal GPS tracking is disabled.
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[13px] font-semibold text-[#0D0D0D]">Visit Outcome Funnel</div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 text-[12px] font-medium text-[#0D0D0D]"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Total Logged Visits</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">{fieldVisits.length}</div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Completed</div>
          <div className="mt-1 text-[20px] font-semibold text-[#15803D]">{completedCount}</div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Active Check-Ins</div>
          <div className="mt-1 text-[20px] font-semibold text-[#1A63DB]">
            {fieldVisits.filter((v) => v.status === 'Checked In').length}
          </div>
        </div>
      </div>

      <div className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="h-[220px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={outcomeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDEDED" vertical={false} />
              <XAxis dataKey="outcome" tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#1A63DB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
