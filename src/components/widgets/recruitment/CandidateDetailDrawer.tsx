import { Check, Copy, Star, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { formatINRCompact, useHarchiq } from '../../../data/harchiqStore'
import {
  buildPoliteRejectionTemplate,
  checkSkillOverlap,
  computeScorecardAverage,
} from '../../../lib/recruitmentEngine'
import type { CandidateApplication, CandidateStage, JobRequisition } from '../../../types/hrms'

interface CandidateDetailDrawerProps {
  candidate: CandidateApplication
  requisition?: JobRequisition
  onClose: () => void
  onScheduleInterview: (candidateId: string) => void
  onDraftOffer: (candidateId: string) => void
}

const ALL_STAGES: CandidateStage[] = [
  'Applied',
  'Screening',
  'Technical Interview',
  'HR / Final',
  'Offer Extended',
  'Hired',
  'Declined',
  'Rejected',
]

export default function CandidateDetailDrawer({
  candidate,
  requisition,
  onClose,
  onScheduleInterview,
  onDraftOffer,
}: CandidateDetailDrawerProps) {
  const {
    role,
    currentUser,
    interviews,
    scorecards,
    candidateNotes,
    moveCandidateStage,
    addCandidateNote,
  } = useHarchiq()

  const [noteText, setNoteText] = useState('')
  const [noteVis, setNoteVis] = useState<'HR & Panel' | 'HR Only'>('HR & Panel')
  const [copiedReject, setCopiedReject] = useState(false)

  const canSeeExpectedCtc =
    role === 'hr-admin' ||
    role === 'executive' ||
    (role === 'manager' && candidate.stage === 'HR / Final')

  const overlap = checkSkillOverlap(requisition?.skillsRequired, candidate.skills)
  const avgRating = computeScorecardAverage(scorecards, candidate.id)
  const candInterviews = interviews.filter((i) => i.candidateId === candidate.id)
  const candScorecards = scorecards.filter((s) => s.candidateId === candidate.id)
  const candNotes = candidateNotes.filter(
    (n) => n.candidateId === candidate.id && (n.visibility === 'HR & Panel' || role === 'hr-admin' || role === 'executive')
  )

  const handleAddNote = (e: FormEvent) => {
    e.preventDefault()
    if (!noteText.trim()) return
    addCandidateNote({
      candidateId: candidate.id,
      authorName: currentUser.name,
      authorRole: role,
      text: noteText.trim(),
      visibility: noteVis,
    })
    setNoteText('')
  }

  const copyRejectTemplate = async () => {
    if (!requisition) return
    try {
      await navigator.clipboard.writeText(buildPoliteRejectionTemplate(candidate, requisition))
      setCopiedReject(true)
      setTimeout(() => setCopiedReject(false), 1800)
    } catch {
      // ignore
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35"
      onClick={onClose}
    >
      <div
        className="h-dvh w-full max-w-[460px] overflow-y-auto bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 border-b border-[#EDEDED] pb-3.5">
          <div>
            <div className="text-[16px] font-semibold text-[#0D0D0D]">{candidate.name}</div>
            <div className="text-[12px] text-[#6E6E6E]">
              {requisition?.title ?? candidate.requisitionId} · {candidate.source}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#6E6E6E] hover:bg-[#F4F4F4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Contact & Stage Controls */}
        <div className="mt-4 space-y-3 text-[12px]">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={candidate.stage}
              onChange={(e) => moveCandidateStage(candidate.id, e.target.value as CandidateStage)}
              className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] font-medium"
            >
              {ALL_STAGES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            {avgRating !== null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2.5 py-1 text-[11px] font-semibold text-[#B45309]">
                <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                {avgRating} / 5 avg
              </span>
            )}
          </div>

          <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3 space-y-1">
            {candidate.email && <div>Email: <span className="text-[#0D0D0D]">{candidate.email}</span></div>}
            {candidate.phoneE164 && <div>Phone: <span className="tabular-nums text-[#0D0D0D]">{candidate.phoneE164}</span></div>}
            {candidate.currentCity && <div>City: <span className="text-[#0D0D0D]">{candidate.currentCity}</span></div>}
            {canSeeExpectedCtc && candidate.expectedCtcINR && (
              <div>Expected CTC: <span className="tabular-nums font-medium text-[#0D0D0D]">{formatINRCompact(candidate.expectedCtcINR)}/yr</span></div>
            )}
            {candidate.consentAcceptedAt && (
              <div className="pt-1 text-[10.5px] text-[#15803D]">
                DPDP consent recorded on {candidate.consentAcceptedAt} ({candidate.privacyNoticeVersion ?? 'v1.0'})
              </div>
            )}
          </div>

          {/* Transparent Keyword Overlap */}
          {overlap.total > 0 && (
            <div className="rounded-xl border border-[#EDEDED] p-3">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#0D0D0D]">
                  Listed Skill Overlap ({overlap.matched.length}/{overlap.total})
                </span>
                <span className="text-[10px] text-[#8E8E8E]">Human review required</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {overlap.matched.map((s) => (
                  <span key={s} className="rounded-full bg-[#F0FDF4] px-2 py-0.5 text-[10.5px] text-[#15803D]">
                    ✓ {s}
                  </span>
                ))}
                {overlap.missing.map((s) => (
                  <span key={s} className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10.5px] text-[#6E6E6E]">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Resume Metadata */}
          {candidate.resumeSummaryText && (
            <div className="rounded-xl border border-[#EDEDED] p-3">
              <div className="text-[11px] font-semibold text-[#0D0D0D]">
                Resume: {candidate.resumeFileName ?? 'Uploaded metadata'}
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#525252]">
                {candidate.resumeSummaryText}
              </p>
            </div>
          )}

          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onScheduleInterview(candidate.id)}
              className="rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[11.5px] font-medium text-white"
            >
              Schedule Interview
            </button>
            {(role === 'hr-admin' || role === 'executive') && (
              <button
                type="button"
                onClick={() => onDraftOffer(candidate.id)}
                className="rounded-full bg-[#0D0D0D] px-3.5 py-1.5 text-[11.5px] font-medium text-white"
              >
                Draft Offer
              </button>
            )}
            <button
              type="button"
              onClick={() => void copyRejectTemplate()}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px] text-[#525252]"
            >
              {copiedReject ? <Check className="h-3 w-3 text-[#15803D]" /> : <Copy className="h-3 w-3" />}
              {copiedReject ? 'Template Copied' : 'Polite Reject Text'}
            </button>
          </div>

          {/* Interviews & Scorecards */}
          {candInterviews.length > 0 && (
            <div className="space-y-1.5 border-t border-[#EDEDED] pt-3">
              <div className="text-[11.5px] font-semibold text-[#0D0D0D]">Interviews ({candInterviews.length})</div>
              {candInterviews.map((i) => (
                <div key={i.id} className="rounded-lg bg-[#FAFAFA] px-3 py-2 text-[11px]">
                  <div className="font-medium text-[#0D0D0D]">{i.roundTitle}</div>
                  <div className="text-[#6E6E6E]">{i.mode} · {i.status}</div>
                </div>
              ))}
            </div>
          )}

          {candScorecards.length > 0 && (
            <div className="space-y-1.5 border-t border-[#EDEDED] pt-3">
              <div className="text-[11.5px] font-semibold text-[#0D0D0D]">Scorecards</div>
              {candScorecards.map((s) => (
                <div key={s.id} className="rounded-lg border border-[#EDEDED] p-2.5 text-[11px]">
                  <div className="flex justify-between font-medium text-[#0D0D0D]">
                    <span>{s.interviewerName}</span>
                    <span className="text-[#15803D]">{s.recommendation}</span>
                  </div>
                  <p className="mt-1 text-[#525252]">{s.strengths}</p>
                </div>
              ))}
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2 border-t border-[#EDEDED] pt-3">
            <div className="text-[11.5px] font-semibold text-[#0D0D0D]">Notes</div>
            <form onSubmit={handleAddNote} className="space-y-2">
              <textarea
                rows={2}
                placeholder="Add internal review note..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="w-full rounded-lg border border-[#E5E5E5] px-2.5 py-1.5 text-base sm:text-[12px]"
              />
              <div className="flex items-center justify-between">
                <select
                  value={noteVis}
                  onChange={(e) => setNoteVis(e.target.value as 'HR & Panel' | 'HR Only')}
                  className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 text-[11px]"
                >
                  <option value="HR & Panel">HR & Panel</option>
                  <option value="HR Only">HR Only</option>
                </select>
                <button
                  type="submit"
                  className="rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white"
                >
                  Add Note
                </button>
              </div>
            </form>
            <div className="space-y-1.5">
              {candNotes.map((n) => (
                <div key={n.id} className="rounded-lg bg-[#FAFAFA] px-3 py-2 text-[11px]">
                  <div className="flex justify-between text-[#6E6E6E]">
                    <span className="font-medium text-[#0D0D0D]">{n.authorName}</span>
                    <span>{n.visibility} · {n.timestamp}</span>
                  </div>
                  <p className="mt-0.5 text-[#404040]">{n.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
