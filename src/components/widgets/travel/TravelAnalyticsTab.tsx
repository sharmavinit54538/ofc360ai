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
import { getTripEstimatedTotal, safeExportCsv } from '../../../lib/travelEngine'
import AccessRestrictedCard from '../AccessRestrictedCard'

export default function TravelAnalyticsTab() {
  const { role, setRole, travelTrips, logSecurityEvent } = useHarchiq()

  if (role === 'employee' || role === 'it-admin') {
    return (
      <AccessRestrictedCard
        feature="Travel Spend Analytics"
        requiredRoles={['hr-admin', 'executive', 'manager']}
        onSwitchRole={setRole}
      />
    )
  }

  const totalSpend = useMemo(
    () => travelTrips.reduce((sum, t) => sum + getTripEstimatedTotal(t), 0),
    [travelTrips]
  )
  const pendingAdvances = useMemo(
    () =>
      travelTrips
        .filter((t) => t.status !== 'Settled')
        .reduce((sum, t) => sum + t.advanceIssuedINR, 0),
    [travelTrips]
  )
  const exceptionCount = useMemo(
    () =>
      travelTrips.filter((t) => t.expenseLines.some((e) => e.outOfPolicy)).length,
    [travelTrips]
  )
  const exceptionRate =
    travelTrips.length === 0 ? 0 : Math.round((exceptionCount / travelTrips.length) * 100)

  const deptData = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of travelTrips) {
      map.set(t.department, (map.get(t.department) ?? 0) + getTripEstimatedTotal(t))
    }
    return Array.from(map.entries()).map(([dept, spend]) => ({
      dept: dept.split(' ')[0],
      spend,
    }))
  }, [travelTrips])

  const handleExport = () => {
    safeExportCsv(
      ['Trip ID', 'Title', 'Employee', 'Dept', 'Status', 'Advance Issued', 'Est Total'],
      travelTrips.map((t) => [
        t.id,
        t.title,
        t.employeeName,
        t.department,
        t.status,
        t.advanceIssuedINR,
        getTripEstimatedTotal(t),
      ]),
      'ofc360-travel-expense-report.csv'
    )
    logSecurityEvent('Travel CSV Exported', `Exported ${travelTrips.length} trips.`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[13px] font-semibold text-[#0D0D0D]">Travel Spend & Exceptions</div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 text-[12px] font-medium text-[#0D0D0D]"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Total Trips</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">{travelTrips.length}</div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Est. Total Spend</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">
            ₹{totalSpend.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Pending Advances</div>
          <div className="mt-1 text-[20px] font-semibold text-[#B45309]">
            ₹{pendingAdvances.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Policy Exception %</div>
          <div className="mt-1 text-[20px] font-semibold text-[#1A63DB]">{exceptionRate}%</div>
        </div>
      </div>

      <div className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
          Spend by Department (₹)
        </div>
        <div className="h-[220px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDEDED" vertical={false} />
              <XAxis dataKey="dept" tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <YAxis tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <Tooltip />
              <Bar dataKey="spend" fill="#1A63DB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
