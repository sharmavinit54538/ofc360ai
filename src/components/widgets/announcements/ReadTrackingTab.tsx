import { Bell, Check, Download, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DEPARTMENTS, useHarchiq } from '../../../data/harchiqStore'
import { buildReadReportCsv, computeAnnouncementStats } from '../../../lib/announcementUtils'

export default function ReadTrackingTab() {
  const { role, currentUser, employees, announcements, announcementReceipts, sendAnnouncementReminders } =
    useHarchiq()

  const published = useMemo(
    () =>
      announcements.filter((a) => {
        if (a.status !== 'Published') return false
        if (role === 'manager') return a.authorEmployeeId === currentUser.id
        if (role === 'it-admin') return a.category === 'IT & Security'
        return true
      }),
    [announcements, role, currentUser.id]
  )

  const [selectedId, setSelectedId] = useState<string>(published[0]?.id ?? '')
  const [rosterFilter, setRosterFilter] = useState<'all' | 'ack' | 'read' | 'unread'>('all')
  const [query, setQuery] = useState('')
  const [reminderBanner, setReminderBanner] = useState<string | null>(null)
  const [exported, setExported] = useState(false)

  const activeAnn = published.find((a) => a.id === selectedId) ?? published[0]
  const stats = activeAnn
    ? computeAnnouncementStats(activeAnn, employees, announcementReceipts)
    : null

  const deptChart = useMemo(() => {
    if (!activeAnn || !stats) return []
    return DEPARTMENTS.map((dept) => {
      const deptTargets = stats.targetEmployees.filter((e) => e.department === dept)
      if (deptTargets.length === 0) return null
      const readInDept = deptTargets.filter((e) =>
        announcementReceipts.some((r) => r.announcementId === activeAnn.id && r.employeeId === e.id && r.readAt)
      ).length
      return { name: dept.split(' ')[0], pct: Math.round((readInDept / deptTargets.length) * 100) }
    }).filter((d): d is { name: string; pct: number } => Boolean(d))
  }, [activeAnn, stats, announcementReceipts])

  const filteredRoster = useMemo(() => {
    if (!activeAnn || !stats) return []
    const q = query.trim().toLowerCase()
    return stats.targetEmployees.filter((emp) => {
      const rec = announcementReceipts.find((r) => r.announcementId === activeAnn.id && r.employeeId === emp.id)
      const isAck = Boolean(rec?.acknowledgedAt && (rec.acknowledgedVersion ?? 1) === activeAnn.version)
      const isRead = Boolean(rec?.readAt)
      if (rosterFilter === 'ack' && !isAck) return false
      if (rosterFilter === 'read' && (!isRead || isAck)) return false
      if (rosterFilter === 'unread' && isRead) return false
      if (!q) return true
      return [emp.name, emp.department, emp.location].join(' ').toLowerCase().includes(q)
    })
  }, [activeAnn, stats, announcementReceipts, rosterFilter, query])

  if (!activeAnn || !stats) {
    return <div className="p-8 text-center text-[12px] text-[#6E6E6E]">No published notices available to track.</div>
  }

  const handleRemindAll = () => {
    const ids = stats.unreadEmployees.map((e) => e.id)
    if (ids.length === 0) return
    sendAnnouncementReminders(activeAnn.id, ids)
    setReminderBanner(`In-app demo reminder sent to ${ids.length} unread employee(s).`)
    setTimeout(() => setReminderBanner(null), 3500)
  }

  const handleExport = () => {
    const csv = buildReadReportCsv(activeAnn, stats.targetEmployees, announcementReceipts)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `read-report-${activeAnn.id.toLowerCase()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    setExported(true)
    setTimeout(() => setExported(false), 1800)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <select
          value={activeAnn.id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="min-w-0 flex-1 rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px] font-medium"
        >
          {published.map((a) => {
            const st = computeAnnouncementStats(a, employees, announcementReceipts)
            return (
              <option key={a.id} value={a.id}>
                {a.title} ({st.unreadEmployees.length} unread)
              </option>
            )
          })}
        </select>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={stats.unreadEmployees.length === 0}
            onClick={handleRemindAll}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[11px] font-medium text-white disabled:opacity-40"
          >
            <Bell className="h-3.5 w-3.5" /> Remind All Unread ({stats.unreadEmployees.length})
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
          >
            {exported ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Download className="h-3.5 w-3.5" />}
            {exported ? 'Exported' : 'Export CSV'}
          </button>
        </div>
      </div>

      {reminderBanner && (
        <div className="rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-3.5 py-2 text-[12px] text-[#1D4ED8]">
          {reminderBanner}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Target Audience</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">{stats.targetCount}</div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Read Rate</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">{stats.readPct}%</div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Acknowledged</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#15803D]">
            {activeAnn.requireAcknowledgement ? `${stats.ackPct}%` : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Unread / Pending</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#B45309]">{stats.unreadEmployees.length}</div>
        </div>
      </div>

      {/* Department Read-Rate Chart */}
      {deptChart.length > 1 && (
        <div className="min-w-0 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="mb-2 text-[12px] font-medium text-[#525252]">Department Read Rate (%)</div>
          <div className="h-[170px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChart} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                <Bar dataKey="pct" fill="#1A63DB" radius={[5, 5, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8E8E]" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search employee..." className="w-full rounded-full border border-[#E5E5E5] bg-[#FAFAFA] py-1.5 pl-8 pr-3 text-base sm:text-[12px]" />
        </div>
        <div className="flex flex-wrap gap-1">
          {(['all', 'ack', 'read', 'unread'] as const).map((f) => (
            <button key={f} type="button" onClick={() => setRosterFilter(f)} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium capitalize ${rosterFilter === f ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E5E5E5] text-[#525252]'}`}>
              {f === 'ack' ? 'Acknowledged' : f === 'read' ? 'Read Only' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Roster */}
      <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
        {filteredRoster.map((emp) => {
          const rec = announcementReceipts.find((r) => r.announcementId === activeAnn.id && r.employeeId === emp.id)
          const isAck = Boolean(rec?.acknowledgedAt && (rec.acknowledgedVersion ?? 1) === activeAnn.version)
          const isRead = Boolean(rec?.readAt)
          return (
            <div key={emp.id} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[12px]">
              <div>
                <div className="font-medium text-[#0D0D0D]">{emp.name}</div>
                <div className="text-[11px] text-[#6E6E6E]">{emp.department} · {emp.location}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${isAck ? 'bg-[#F0FDF4] text-[#15803D]' : isRead ? 'bg-[#F4F4F4] text-[#525252]' : 'bg-[#FFFBEB] text-[#B45309]'}`}>
                  {isAck ? 'Acknowledged' : isRead ? 'Read' : 'Unread'}
                </span>
                {!isRead && (
                  <button
                    type="button"
                    onClick={() => {
                      sendAnnouncementReminders(activeAnn.id, [emp.id])
                      setReminderBanner(`Reminder sent to ${emp.name} (in-app demo).`)
                      setTimeout(() => setReminderBanner(null), 2500)
                    }}
                    className="rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[10px] font-medium hover:bg-[#F4F4F4]"
                  >
                    {rec?.reminderSentAt ? 'Reminded' : 'Send Reminder'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
