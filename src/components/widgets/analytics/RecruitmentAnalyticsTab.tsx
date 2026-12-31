import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useHarchiq } from '../../../data/harchiqStore'
import {
  computeMedianTimeToHire,
  computeRecruitmentFunnel,
  computeRequisitionDaysOpen,
} from '../../../lib/analyticsEngine'

export default function RecruitmentAnalyticsTab() {
  const { role, currentUser, jobRequisitions, candidates, getEmployeeById } = useHarchiq()
  const [selectedReqId, setSelectedReqId] = useState<string>('All')

  const scopedReqs = useMemo(
    () =>
      jobRequisitions.filter((r) => {
        if (role === 'manager') return r.department === currentUser.department
        return true
      }),
    [jobRequisitions, role, currentUser.department]
  )

  const scopedCandidates = useMemo(() => {
    const allowedReqIds = new Set(scopedReqs.map((r) => r.id))
    return candidates.filter((c) => {
      if (!allowedReqIds.has(c.requisitionId)) return false
      if (selectedReqId !== 'All' && c.requisitionId !== selectedReqId) return false
      return true
    })
  }, [candidates, scopedReqs, selectedReqId])

  const funnel = useMemo(() => computeRecruitmentFunnel(scopedCandidates), [scopedCandidates])
  const medianDays = useMemo(() => computeMedianTimeToHire(scopedCandidates), [scopedCandidates])
  const openRoles = scopedReqs.filter((r) => r.status === 'Open').reduce((s, r) => s + r.openings, 0)
  const offers = scopedCandidates.filter((c) => c.stage === 'Hired' || c.stage === 'Declined' || c.stage === 'Offer Extended')
  const hiredCount = scopedCandidates.filter((c) => c.stage === 'Hired').length
  const offerAcceptPct = offers.length ? Math.round((hiredCount / offers.length) * 100) : 0

  const sourceData = useMemo(() => {
    const sources = ['LinkedIn', 'Naukri', 'Referral', 'Careers Page', 'Campus']
    return sources.map((src) => {
      const list = scopedCandidates.filter((c) => c.source === src)
      return {
        name: src,
        candidates: list.length,
        hires: list.filter((c) => c.stage === 'Hired').length,
      }
    })
  }, [scopedCandidates])

  const declineReasons = useMemo(() => {
    const map = new Map<string, number>()
    scopedCandidates
      .filter((c) => c.stage === 'Declined' && c.declineReason)
      .forEach((c) => map.set(c.declineReason!, (map.get(c.declineReason!) ?? 0) + 1))
    return Array.from(map.entries()).map(([reason, count]) => ({ reason, count }))
  }, [scopedCandidates])

  const maxFunnel = Math.max(1, funnel[0]?.count ?? 1)

  return (
    <div className="space-y-4 p-4">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Active Open Roles</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">{openRoles}</div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Median Time to Hire</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">{medianDays}d</div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Offer Acceptance</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#15803D]">{offerAcceptPct}%</div>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Active Pipeline</div>
          <div className="mt-1 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">{scopedCandidates.length}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Stepped Funnel Visual */}
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3.5">
          <div className="mb-2.5 flex items-center justify-between text-[12px] font-medium text-[#525252]">
            <span>Candidate Conversion Funnel</span>
            {selectedReqId !== 'All' && (
              <button type="button" onClick={() => setSelectedReqId('All')} className="text-[11px] text-[#1A63DB] hover:underline">
                Clear filter
              </button>
            )}
          </div>
          <div className="space-y-2">
            {funnel.map((f) => (
              <div key={f.stage} className="text-[11px]">
                <div className="mb-1 flex justify-between">
                  <span className="font-medium text-[#0D0D0D]">{f.stage}</span>
                  <span className="tabular-nums text-[#6E6E6E]">
                    {f.count} ({f.convPct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E5E5E5]">
                  <div
                    className="h-full rounded-full bg-[#1A63DB]"
                    style={{ width: `${Math.max(4, Math.round((f.count / maxFunnel) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Source Effectiveness */}
        <div className="min-w-0 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3.5">
          <div className="mb-2 text-[12px] font-medium text-[#525252]">Source Effectiveness</div>
          <div className="h-[190px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sourceData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EAEAEA" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#6E6E6E' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #E5E5E5', fontSize: 11 }} />
                <Bar dataKey="candidates" fill="#0D0D0D" radius={[4, 4, 0, 0]} name="Candidates" />
                <Bar dataKey="hires" fill="#1A63DB" radius={[4, 4, 0, 0]} name="Hires" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Decline Reasons */}
      {declineReasons.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5 text-[11px]">
          <span className="font-semibold text-[#0D0D0D]">Offer Decline Reasons:</span>
          {declineReasons.map((d) => (
            <span key={d.reason} className="rounded-full border border-[#E5E5E5] bg-white px-2.5 py-0.5 text-[#525252]">
              {d.reason}: <strong className="text-[#0D0D0D]">{d.count}</strong>
            </span>
          ))}
        </div>
      )}

      {/* Open Requisitions Table */}
      <div className="overflow-x-auto rounded-xl border border-[#EDEDED]">
        <table className="w-full min-w-[600px] border-collapse text-left text-[12px]">
          <thead className="border-b border-[#EDEDED] bg-[#FAFAFA] text-[11px] font-medium text-[#6E6E6E]">
            <tr>
              <th className="px-3.5 py-2.5">Role</th>
              <th className="px-3 py-2.5">Department</th>
              <th className="px-3 py-2.5">Openings</th>
              <th className="px-3 py-2.5">Days Open</th>
              <th className="px-3 py-2.5">Hiring Manager</th>
              <th className="px-3.5 py-2.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4F4F4]">
            {scopedReqs.map((r) => {
              const days = computeRequisitionDaysOpen(r)
              const atRisk = days > r.targetDaysToFill && r.status === 'Open'
              const hm = getEmployeeById(r.hiringManagerId)
              return (
                <tr
                  key={r.id}
                  onClick={() => setSelectedReqId(selectedReqId === r.id ? 'All' : r.id)}
                  className={`cursor-pointer transition-colors hover:bg-[#FAFAFA] ${selectedReqId === r.id ? 'bg-[#EFF6FF]/60' : ''}`}
                >
                  <td className="px-3.5 py-2.5 font-medium text-[#0D0D0D]">{r.title}</td>
                  <td className="px-3 py-2.5 text-[#525252]">{r.department}</td>
                  <td className="px-3 py-2.5 tabular-nums text-[#0D0D0D]">{r.openings}</td>
                  <td className="px-3 py-2.5 tabular-nums">
                    <span className={atRisk ? 'font-medium text-[#B45309]' : 'text-[#525252]'}>
                      {days}d / {r.targetDaysToFill}d {atRisk ? '· At Risk' : ''}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-[#525252]">{hm?.name ?? '—'}</td>
                  <td className="px-3.5 py-2.5 text-right">
                    <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] font-medium text-[#525252]">
                      {r.status}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
