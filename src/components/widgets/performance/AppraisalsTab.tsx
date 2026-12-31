import { Megaphone } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { COMPETENCY_TEMPLATES } from '../../../data/performanceSeedData'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeWeightedReviewScore } from '../../../lib/performanceEngine'
import type { PerformanceReview } from '../../../types/hrms'
import ReviewDetailDrawer from './ReviewDetailDrawer'

interface AppraisalsTabProps {
  onRunPrompt: (prompt: string) => void
}

export default function AppraisalsTab({ onRunPrompt }: AppraisalsTabProps) {
  const {
    role,
    currentUser,
    performanceCycles,
    performanceReviews,
    updatePerformanceReview,
    getEmployeeById,
  } = useHarchiq()

  const [cycleId, setCycleId] = useState('CYC-2026-Q4')
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null)
  const [myNotice, setMyNotice] = useState<string | null>(null)

  const cycle = performanceCycles.find((c) => c.id === cycleId) ?? performanceCycles[1]
  const myReview = useMemo(
    () => performanceReviews.find((r) => r.cycleId === cycleId && r.employeeId === currentUser.id),
    [performanceReviews, cycleId, currentUser.id]
  )

  const [selfRatings, setSelfRatings] = useState<Record<string, number>>(myReview?.selfCompetencyRatings ?? {})
  const [selfSummary, setSelfSummary] = useState(myReview?.selfSummary ?? '')
  const [selfWins, setSelfWins] = useState(myReview?.selfWins ?? '')
  const [selfGrowth, setSelfGrowth] = useState(myReview?.selfGrowthGoals ?? '')

  const visibleQueue = useMemo(() => {
    return performanceReviews.filter((r) => {
      if (r.cycleId !== cycleId) return false
      if (role === 'manager') return r.managerId === currentUser.id || r.employeeId === currentUser.id
      if (role === 'employee' || role === 'it-admin') return r.employeeId === currentUser.id
      return true
    })
  }, [performanceReviews, cycleId, role, currentUser.id])

  const selectedReview = useMemo(
    () => performanceReviews.find((r) => r.id === selectedReviewId) ?? null,
    [performanceReviews, selectedReviewId]
  )

  const handleSelfSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!myReview) return
    updatePerformanceReview(
      myReview.id,
      {
        selfCompetencyRatings: selfRatings,
        selfSummary,
        selfWins,
        selfGrowthGoals: selfGrowth,
        status: 'Self-Review Submitted',
        selfSubmittedAt: new Date().toISOString().slice(0, 10),
      },
      'Self-Review Submitted'
    )
    setMyNotice('Self-review submitted successfully.')
    setTimeout(() => setMyNotice(null), 2600)
  }

  return (
    <div className="space-y-4 p-4">
      {/* Cycle Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] px-4 py-3">
        <div>
          <div className="flex items-center gap-2">
            <select
              value={cycleId}
              onChange={(e) => setCycleId(e.target.value)}
              className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-base sm:text-[12px] font-semibold"
            >
              {performanceCycles.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-medium text-[#525252] ring-1 ring-[#E5E5E5]">
              {cycle?.status}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-[#6E6E6E]">
            Self-review due {cycle?.selfReviewDue} · Weights: {cycle?.goalWeightPct}% Goals / {cycle?.competencyWeightPct}% Competencies
          </div>
        </div>
        {role === 'hr-admin' && (
          <button
            type="button"
            onClick={() => onRunPrompt('Announcements')}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-medium"
          >
            <Megaphone className="h-3 w-3" /> Post Reminder Notice
          </button>
        )}
      </div>

      {/* My Self-Review Card (if present & pending) */}
      {myReview && myReview.status !== 'Finalized & Shared' && (
        <form onSubmit={handleSelfSubmit} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-white p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-[13.5px] font-semibold text-[#0D0D0D]">My Self-Review</h4>
            <span className="text-[11px] text-[#6E6E6E]">
              Auto OKR Score: <strong className="text-[#0D0D0D]">{myReview.goalScoreAuto} / 5</strong>
            </span>
          </div>
          {myNotice && <div className="rounded-lg bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">{myNotice}</div>}
          <div className="space-y-2">
            {COMPETENCY_TEMPLATES.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAFAFA] px-3 py-2 text-[12px]">
                <span className="font-medium text-[#0D0D0D]">{c.name}</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSelfRatings((p) => ({ ...p, [c.id]: n }))}
                      className={`h-7 w-7 rounded-full text-[11px] font-semibold ${
                        (selfRatings[c.id] ?? 0) === n ? 'bg-[#0D0D0D] text-white' : 'bg-white text-[#6E6E6E] ring-1 ring-[#E5E5E5]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <textarea rows={2} placeholder="Summary of your impact this cycle..." value={selfSummary} onChange={(e) => setSelfSummary(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input placeholder="Key wins" value={selfWins} onChange={(e) => setSelfWins(e.target.value)} className="rounded-lg border border-[#E5E5E5] px-3 py-1.5 text-base sm:text-[12px]" />
            <input placeholder="Areas to grow next quarter" value={selfGrowth} onChange={(e) => setSelfGrowth(e.target.value)} className="rounded-lg border border-[#E5E5E5] px-3 py-1.5 text-base sm:text-[12px]" />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white">
              Submit Self-Review
            </button>
          </div>
        </form>
      )}

      {/* Review Queue */}
      <div className="space-y-2">
        <div className="hidden overflow-x-auto rounded-xl border border-[#E5E5E5] sm:block">
          <table className="w-full text-left text-[12px]">
            <thead className="bg-[#FAFAFA] text-[11px] text-[#6E6E6E]">
              <tr>
                <th className="px-3 py-2 font-medium">Employee</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Score</th>
                <th className="px-3 py-2 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDEDED]">
              {visibleQueue.map((r) => {
                const emp = getEmployeeById(r.employeeId)
                const score =
                  r.calibratedRating ??
                  computeWeightedReviewScore(r.goalScoreAuto, r.managerCompetencyRatings, cycle.goalWeightPct, cycle.competencyWeightPct)
                return (
                  <tr key={r.id} onClick={() => setSelectedReviewId(r.id)} className="cursor-pointer hover:bg-[#FAFAFA]">
                    <td className="px-3 py-2.5 font-medium text-[#0D0D0D]">{emp?.name ?? r.employeeId}</td>
                    <td className="px-3 py-2.5"><span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10.5px]">{r.status}</span></td>
                    <td className="px-3 py-2.5 tabular-nums font-medium">{score} / 5</td>
                    <td className="px-3 py-2.5 text-[11px] text-[#525252]">{r.recommendedAction}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="space-y-2 sm:hidden">
          {visibleQueue.map((r: PerformanceReview) => {
            const emp = getEmployeeById(r.employeeId)
            return (
              <div key={r.id} onClick={() => setSelectedReviewId(r.id)} className="cursor-pointer rounded-xl border border-[#E5E5E5] bg-white p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0D0D0D]">{emp?.name ?? r.employeeId}</span>
                  <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px]">{r.status}</span>
                </div>
                <div className="mt-1 text-[11px] text-[#6E6E6E]">{r.recommendedAction}</div>
              </div>
            )
          })}
        </div>
      </div>

      {selectedReview && (
        <ReviewDetailDrawer
          review={selectedReview}
          goalWeightPct={cycle.goalWeightPct}
          compWeightPct={cycle.competencyWeightPct}
          onClose={() => setSelectedReviewId(null)}
          onRunPrompt={onRunPrompt}
        />
      )}
    </div>
  )
}
