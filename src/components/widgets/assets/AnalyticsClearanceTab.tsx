import { Check, Download, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatINRCompact, useHarchiq } from '../../../data/harchiqStore'
import { ASSET_CATEGORIES, buildAssetsCsv, daysUntilDate, estimateBookValueINR } from '../../../lib/assetUtils'
import type { AssetItem } from '../../../types/hrms'
import { ReturnAssetModal } from './AssignReturnModals'

const PIE_COLORS = ['#1A63DB', '#171717', '#B45309', '#A3A3A3']

export default function AnalyticsClearanceTab() {
  const { role, employees, assets, getEmployeeById, logSecurityEvent } = useHarchiq()
  const [returnAssetTarget, setReturnAssetTarget] = useState<AssetItem | null>(null)
  const [reminderSent, setReminderSent] = useState<string | null>(null)
  const [exported, setExported] = useState(false)

  const grossValue = useMemo(() => assets.reduce((s, a) => s + a.purchaseCostINR, 0), [assets])
  const netBookValue = useMemo(() => assets.reduce((s, a) => s + estimateBookValueINR(a), 0), [assets])
  const assignedCount = assets.filter((a) => a.status === 'Assigned').length
  const assignedRate = assets.length ? Math.round((assignedCount / assets.length) * 100) : 0
  const expiringCount = assets.filter((a) => {
    const d = daysUntilDate(a.warrantyExpiry)
    return d >= 0 && d <= 60
  }).length
  const verifiedLast90 = assets.filter((a) => a.lastAuditedAt && Math.abs(daysUntilDate(a.lastAuditedAt)) <= 90).length
  const auditPct = assets.length ? Math.round((verifiedLast90 / assets.length) * 100) : 0

  const valueByCategory = useMemo(
    () =>
      ASSET_CATEGORIES.map((cat) => ({
        name: cat.split(' ')[0],
        value: Math.round(
          assets.filter((a) => a.category === cat).reduce((s, a) => s + a.purchaseCostINR, 0) / 1000
        ),
      })).filter((d) => d.value > 0),
    [assets]
  )

  const statusData = useMemo(
    () => [
      { name: 'Assigned', value: assets.filter((a) => a.status === 'Assigned').length },
      { name: 'In Stock', value: assets.filter((a) => a.status === 'In Stock').length },
      { name: 'In Repair', value: assets.filter((a) => a.status === 'In Repair').length },
      { name: 'Retired', value: assets.filter((a) => a.status === 'Retired' || a.status === 'Lost / Stolen').length },
    ].filter((d) => d.value > 0),
    [assets]
  )

  const offboardingEmployees = employees.filter((e) => e.status === 'Offboarding')

  const handleExport = () => {
    const csv = buildAssetsCsv(assets, (id) => (id ? getEmployeeById(id)?.name ?? id : ''))
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'harchiq-assets-export.csv'
    a.click()
    URL.revokeObjectURL(url)
    logSecurityEvent('Assets CSV Exported', `Exported ${assets.length} asset records.`)
    setExported(true)
    setTimeout(() => setExported(false), 1800)
  }

  return (
    <div className="space-y-4 p-4">
      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Gross Purchase Value</div>
          <div className="mt-1 text-[18px] font-semibold tabular-nums text-[#0D0D0D]">{formatINRCompact(grossValue)}</div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Est. Net Book Value</div>
          <div className="mt-1 text-[18px] font-semibold tabular-nums text-[#0D0D0D]">{formatINRCompact(netBookValue)}</div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Assigned Rate</div>
          <div className="mt-1 text-[18px] font-semibold tabular-nums text-[#0D0D0D]">{assignedRate}%</div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Expiring Warranties</div>
          <div className="mt-1 text-[18px] font-semibold tabular-nums text-[#B45309]">{expiringCount}</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="mb-2 text-[12px] font-medium text-[#525252]">Value by Category (₹k)</div>
          <div className="h-[190px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={valueByCategory} margin={{ top: 6, right: 6, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                <Bar dataKey="value" fill="#171717" radius={[5, 5, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="mb-2 text-[12px] font-medium text-[#525252]">Status Breakdown</div>
          <div className="h-[190px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={46} outerRadius={72} paddingAngle={2}>
                  {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Offboarding Clearance Panel */}
      <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white">
        <div className="border-b border-[#EDEDED] bg-[#FAFAFA] px-4 py-2.5 text-[12px] font-semibold text-[#0D0D0D]">
          Offboarding Clearance Panel
        </div>
        <div className="divide-y divide-[#F4F4F4]">
          {offboardingEmployees.map((emp) => {
            const held = assets.filter((a) => a.assignedToEmployeeId === emp.id)
            return (
              <div key={emp.id} className="space-y-2 p-4 text-[12px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[#0D0D0D]">{emp.name}</span>
                    <span className="ml-2 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">
                      Offboarding · {held.length} unreturned
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setReminderSent(emp.id); logSecurityEvent('Return Reminder Sent', `Clearance reminder sent to ${emp.name}.`); setTimeout(() => setReminderSent(null), 2500) }}
                    className="rounded-full border border-[#E5E5E5] px-3 py-1 text-[11px] font-medium hover:bg-[#F4F4F4]"
                  >
                    {reminderSent === emp.id ? 'Reminder Sent ✓' : 'Send Return Reminder'}
                  </button>
                </div>
                {held.map((a) => (
                  <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAFAFA] px-3 py-2 text-[11px]">
                    <span><strong>{a.id}</strong> · {a.name}</span>
                    {role === 'it-admin' && (
                      <button type="button" onClick={() => setReturnAssetTarget(a)} className="inline-flex items-center gap-1 rounded-full bg-[#171717] px-2.5 py-1 text-[10px] font-medium text-white">
                        <RotateCcw className="h-3 w-3" /> Process Return
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )
          })}
          {offboardingEmployees.length === 0 && (
            <div className="px-4 py-6 text-center text-[12px] text-[#6E6E6E]">All clearances are complete.</div>
          )}
        </div>
      </div>

      {/* Physical Audit Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-4 py-3 text-[12px]">
        <div>
          <strong className="text-[#0D0D0D]">{auditPct}%</strong> verified in the last 90 days ({verifiedLast90}/{assets.length} assets)
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
        >
          {exported ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Download className="h-3.5 w-3.5" />}
          {exported ? 'Exported' : 'Export CSV'}
        </button>
      </div>

      {returnAssetTarget && <ReturnAssetModal asset={returnAssetTarget} onClose={() => setReturnAssetTarget(null)} />}
    </div>
  )
}
