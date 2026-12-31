import { X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { COMPETENCY_TEMPLATES } from '../../../data/performanceSeedData'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeWeightedReviewScore } from '../../../lib/performanceEngine'
import type { PerformanceReview } from '../../../types/hrms'

interface ReviewDetailDrawerProps {
  review: PerformanceReview
  goalWeightPct: number
  compWeightPct: number
  onClose: () => void
  onRunPrompt: (prompt: string) => void
}

export default function ReviewDetailDrawer({
  review,
  goalWeightPct,
  compWeightPct,
  onClose,
  onRunPrompt,
}: ReviewDetailDrawerProps) {
  const { role, getEmployeeById, updatePerformanceReview } = useHarchiq()
  const emp = getEmployeeById(review.employeeId)

  const [mgrRatings, setMgrRatings] = useState<Record<string, number>>(
    review.managerCompetencyRatings
  )
  const [mgrSummary, setMgrSummary] = useState(review.managerSummary)
  const [mgrStrengths, setMgrStrengths] = useState(review.managerStrengths)
  const [mgrFocus, setMgrFocus] = useState(review.managerFocusAreas)
  const [recAction, setRecAction] = useState(review.recommendedAction)

  const canReviewAsMgr = role === 'manager' || role === 'hr-admin' || role === 'executive'
  const canFinalize = role === 'hr-admin' || role === 'executive'
  const effectiveScore =
    review.calibratedRating ??
    computeWeightedReviewScore(
      review.goalScoreOverride ?? review.goalScoreAuto,
      mgrRatings,
      goalWeightPct,
      compWeightPct
    )

  const handleManagerSubmit = (e: FormEvent) => {
    e.preventDefault()
    updatePerformanceReview(
      review.id,
      {
        managerCompetencyRatings: mgrRatings,
        managerSummary: mgrSummary,
        managerStrengths: mgrStrengths,
        managerFocusAreas: mgrFocus,
        recommendedAction: recAction,
        status: 'Manager Review Submitted',
        managerSubmittedAt: new Date().toISOString().slice(0, 10),
      },
      'Manager Review Submitted'
    )
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35" onClick={onClose}>
      <div
        className="h-dvh w-full max-w-[560px] overflow-y-auto bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-[#EDEDED] pb-3.5">
          <div>
            <h4 className="text-[15px] font-semibold text-[#0D0D0D]">{emp?.name ?? review.employeeId}</h4>
            <p className="text-[11.5px] text-[#6E6E6E]">
              {review.status} · Weighted Score: <strong className="text-[#0D0D0D]">{effectiveScore} / 5</strong>
            </p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-[#6E6E6E] hover:bg-[#F4F4F4]">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Side-by-side Competency Comparison */}
        <div className="mt-4 space-y-2">
          <div className="grid grid-cols-12 text-[10.5px] font-medium text-[#6E6E6E] px-1">
            <span className="col-span-6">Competency</span>
            <span className="col-span-3 text-center">Self</span>
            <span className="col-span-3 text-center">Manager</span>
          </div>
          {COMPETENCY_TEMPLATES.map((c) => {
            const sVal = review.selfCompetencyRatings[c.id] ?? 0
            const mVal = mgrRatings[c.id] ?? 0
            const gap = sVal > 0 && mVal > 0 && Math.abs(sVal - mVal) >= 2
            return (
              <div
                key={c.id}
                className={`grid grid-cols-12 items-center rounded-xl border px-3 py-2 text-[11.5px] ${
                  gap ? 'border-[#FDE68A] bg-[#FFFBEB]' : 'border-[#EDEDED] bg-[#FAFAFA]'
                }`}
              >
                <div className="col-span-6 font-medium text-[#0D0D0D]">{c.name}</div>
                <div className="col-span-3 text-center tabular-nums text-[#525252]">
                  {sVal > 0 ? `${sVal} / 5` : '—'}
                </div>
                <div className="col-span-3 flex justify-center gap-0.5">
                  {canReviewAsMgr && review.status !== 'Finalized & Shared' ? (
                    [1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setMgrRatings((prev) => ({ ...prev, [c.id]: n }))}
                        className={`h-5 w-5 rounded-full text-[10px] font-semibold ${
                          mVal === n ? 'bg-[#0D0D0D] text-white' : 'bg-white text-[#6E6E6E] ring-1 ring-[#E5E5E5]'
                        }`}
                      >
                        {n}
                      </button>
                    ))
                  ) : (
                    <span className="tabular-nums font-medium text-[#0D0D0D]">
                      {mVal > 0 ? `${mVal} / 5` : '—'}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Self-Review Summary */}
        {review.selfSummary && (
          <div className="mt-4 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3 text-[12px]">
            <div className="font-semibold text-[#0D0D0D]">Employee Self-Review</div>
            <p className="mt-1 text-[#404040]">{review.selfSummary}</p>
            {review.selfWins && <p className="mt-1 text-[11px] text-[#6E6E6E]">Wins: {review.selfWins}</p>}
          </div>
        )}

        {/* Manager Form */}
        {canReviewAsMgr && (
          <form onSubmit={handleManagerSubmit} className="mt-4 space-y-2.5 border-t border-[#EDEDED] pt-4 text-[12px]">
            <div className="font-semibold text-[#0D0D0D]">Manager Assessment</div>
            <textarea rows={2} placeholder="Summary..." value={mgrSummary} onChange={(e) => setMgrSummary(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
            <input placeholder="Key strengths" value={mgrStrengths} onChange={(e) => setMgrStrengths(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] px-3 py-1.5 text-base sm:text-[12px]" />
            <input placeholder="Focus areas" value={mgrFocus} onChange={(e) => setMgrFocus(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] px-3 py-1.5 text-base sm:text-[12px]" />
            <select
              value={recAction}
              onChange={(e) => setRecAction(e.target.value as PerformanceReview['recommendedAction'])}
              className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]"
            >
              <option value="None">Recommended Action: None</option>
              <option value="Increment Review">Increment Review</option>
              <option value="Promotion Review">Promotion Review</option>
              <option value="Role Growth">Role Growth</option>
              <option value="Coaching / PIP">Coaching / PIP</option>
            </select>

            <div className="flex flex-wrap gap-2 pt-1">
              {review.status !== 'Finalized & Shared' && (
                <button type="submit" className="rounded-full bg-[#0D0D0D] px-4 py-1.5 text-[12px] font-medium text-white">
                  Submit Manager Review
                </button>
              )}
              {canFinalize && review.status !== 'Finalized & Shared' && (
                <button
                  type="button"
                  onClick={() => {
                    updatePerformanceReview(review.id, { status: 'Finalized & Shared' }, 'Final Rating Shared')
                    onClose()
                  }}
                  className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white"
                >
                  Finalize & Share
                </button>
              )}
              {canFinalize && review.status === 'Finalized & Shared' && (
                <>
                  <button
                    type="button"
                    onClick={() => onRunPrompt('Salary revisions')}
                    className="rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px] font-medium hover:bg-[#FAFAFA]"
                  >
                    Propose Salary Revision →
                  </button>
                  {review.recommendedAction === 'Promotion Review' && (
                    <button
                      type="button"
                      onClick={() => onRunPrompt(`Promotion letter for ${emp?.name ?? ''}`)}
                      className="rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px] font-medium hover:bg-[#FAFAFA]"
                    >
                      Draft Promotion Letter →
                    </button>
                  )}
                </>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
