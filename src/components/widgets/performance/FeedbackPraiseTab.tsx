import { Award, Lock, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { getSafe360Aggregate } from '../../../lib/performanceEngine'
import type { FeedbackRequest, KudosValueTag } from '../../../types/hrms'

interface FeedbackPraiseTabProps {
  preselectedEmployeeId?: string
  onRunPrompt: (prompt: string) => void
}

const VALUE_TAGS: KudosValueTag[] = [
  'Ownership',
  'Teamwork',
  'Customer First',
  'Craft',
  'Speed & Clarity',
]

export default function FeedbackPraiseTab({
  preselectedEmployeeId,
  onRunPrompt,
}: FeedbackPraiseTabProps) {
  const {
    role,
    currentUser,
    employees,
    kudosPosts,
    feedbackRequests,
    feedbackResponses,
    postKudos,
    toggleKudosReaction,
    submitFeedbackResponse,
    getEmployeeById,
  } = useHarchiq()

  const [subView, setSubView] = useState<'kudos' | '360'>('kudos')
  const [toEmpId, setToEmpId] = useState(
    preselectedEmployeeId ?? employees.find((e) => e.id !== currentUser.id)?.id ?? employees[0]?.id ?? ''
  )
  const [valueTag, setValueTag] = useState<KudosValueTag>('Teamwork')
  const [message, setMessage] = useState('')
  const [activeReq, setActiveReq] = useState<FeedbackRequest | null>(null)
  const [colRating, setColRating] = useState(4)
  const [exeRating, setExeRating] = useState(4)
  const [claRating, setClaRating] = useState(4)
  const [keepDoing, setKeepDoing] = useState('')
  const [improveNext, setImproveNext] = useState('')

  const handlePostKudos = (e: FormEvent) => {
    e.preventDefault()
    if (!message.trim()) return
    postKudos({
      fromEmployeeId: currentUser.id,
      toEmployeeId: toEmpId,
      valueTag,
      message: message.trim(),
    })
    setMessage('')
  }

  const handleSubmit360 = (e: FormEvent) => {
    e.preventDefault()
    if (!activeReq) return
    submitFeedbackResponse({
      requestId: activeReq.id,
      reviewerId: currentUser.id,
      ratings: { collaboration: colRating, execution: exeRating, clarity: claRating },
      continueDoing: keepDoing.trim(),
      improveNext: improveNext.trim(),
    })
    setActiveReq(null)
    setKeepDoing('')
    setImproveNext('')
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex w-fit rounded-full bg-[#F4F4F4] p-0.5">
        <button type="button" onClick={() => setSubView('kudos')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'kudos' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Kudos Wall ({kudosPosts.length})
        </button>
        <button type="button" onClick={() => setSubView('360')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === '360' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          360° Feedback ({feedbackRequests.length})
        </button>
      </div>

      {subView === 'kudos' ? (
        <div className="space-y-4">
          <form onSubmit={handlePostKudos} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <select value={toEmpId} onChange={(e) => setToEmpId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
                {employees.map((e) => <option key={e.id} value={e.id}>Give kudos to {e.name}</option>)}
              </select>
              <select value={valueTag} onChange={(e) => setValueTag(e.target.value as KudosValueTag)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
                {VALUE_TAGS.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div className="flex gap-2">
              <input
                required
                placeholder="Write a concise appreciation message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="flex-1 rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
              />
              <button type="submit" className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white">
                <Send className="h-3.5 w-3.5" /> Post
              </button>
            </div>
          </form>

          <div className="space-y-2.5">
            {kudosPosts.map((k) => {
              const from = getEmployeeById(k.fromEmployeeId)
              const to = getEmployeeById(k.toEmployeeId)
              const clapCount = k.reactions.filter((r) => r.emoji === '👏').length
              return (
                <div key={k.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[12.5px]">
                      <strong className="text-[#0D0D0D]">{from?.name ?? k.fromEmployeeId}</strong>
                      <span className="text-[#6E6E6E]"> praised </span>
                      <strong className="text-[#0D0D0D]">{to?.name ?? k.toEmployeeId}</strong>
                    </div>
                    <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[10.5px] font-medium text-[#525252]">
                      {k.valueTag}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#404040]">{k.message}</p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E6E6E]">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleKudosReaction(k.id, '👏')}
                        className="rounded-full border border-[#E5E5E5] px-2.5 py-0.5 hover:bg-[#FAFAFA]"
                      >
                        👏 {clapCount > 0 ? clapCount : ''}
                      </button>
                      <span>{k.createdAt}</span>
                    </div>
                    {(role === 'hr-admin' || role === 'executive') && (
                      <button
                        type="button"
                        onClick={() => onRunPrompt(`Appreciation letter for ${to?.name ?? ''}`)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1A63DB] hover:underline"
                      >
                        <Award className="h-3 w-3" /> Issue Certificate →
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {feedbackRequests.map((req) => {
            const subject = getEmployeeById(req.subjectEmployeeId)
            const agg = getSafe360Aggregate(req, feedbackResponses, 3)
            const alreadyResponded = feedbackResponses.some(
              (r) => r.requestId === req.id && r.reviewerId === currentUser.id
            )
            return (
              <div key={req.id} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-semibold text-[#0D0D0D]">
                      360° Feedback for {subject?.name ?? req.subjectEmployeeId}
                    </div>
                    <div className="text-[11px] text-[#6E6E6E]">
                      {req.relationship} · {req.anonymousToSubject ? 'Anonymous to subject' : 'Named'} · Due {req.dueDate}
                    </div>
                  </div>
                  {!alreadyResponded && (
                    <button
                      type="button"
                      onClick={() => setActiveReq(req)}
                      className="rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white"
                    >
                      Give Feedback
                    </button>
                  )}
                </div>

                {agg.locked ? (
                  <div className="flex items-center gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3 py-2 text-[11.5px] text-[#6E6E6E]">
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Privacy threshold active: {agg.count} received — waiting for {agg.needed} more response{agg.needed > 1 ? 's' : ''} before sharing aggregate to protect reviewer anonymity.
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3 text-[11.5px]">
                    <div className="flex flex-wrap gap-4 font-medium text-[#0D0D0D]">
                      <span>Overall: {agg.averages?.overall} / 5</span>
                      <span>Collaboration: {agg.averages?.collaboration}</span>
                      <span>Execution: {agg.averages?.execution}</span>
                      <span>Clarity: {agg.averages?.clarity}</span>
                    </div>
                    {agg.continueThemes && agg.continueThemes.length > 0 && (
                      <div className="text-[#404040]">
                        <strong>Keep doing:</strong> {agg.continueThemes.join(' · ')}
                      </div>
                    )}
                    {agg.improveThemes && agg.improveThemes.length > 0 && (
                      <div className="text-[#525252]">
                        <strong>Focus next:</strong> {agg.improveThemes.join(' · ')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {activeReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setActiveReq(null)}>
          <form onSubmit={handleSubmit360} onClick={(e) => e.stopPropagation()} className="w-full max-w-[420px] space-y-3 rounded-2xl bg-white p-5 shadow-xl">
            <h4 className="text-[14px] font-semibold">Submit Anonymous Feedback</h4>
            {[
              { label: 'Collaboration', val: colRating, set: setColRating },
              { label: 'Execution', val: exeRating, set: setExeRating },
              { label: 'Clarity', val: claRating, set: setClaRating },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between text-[12px]">
                <span>{row.label}</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => row.set(n)} className={`h-7 w-7 rounded-full text-[11px] font-semibold ${row.val >= n ? 'bg-[#0D0D0D] text-white' : 'bg-[#F4F4F4] text-[#6E6E6E]'}`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <textarea required rows={2} placeholder="What should they keep doing?" value={keepDoing} onChange={(e) => setKeepDoing(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
            <textarea rows={2} placeholder="What could they focus on next?" value={improveNext} onChange={(e) => setImproveNext(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setActiveReq(null)} className="rounded-full border border-[#E5E5E5] px-4 py-1.5 text-[12px]">Cancel</button>
              <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white">Submit</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
