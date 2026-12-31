import { AlertTriangle, Check, FileText, Plus, UserPlus, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { formatINR, useHarchiq } from '../../../data/harchiqStore'
import type { OfferRecord, WorkMode } from '../../../types/hrms'

interface OffersHireTabProps {
  preselectedCandidateId?: string
  onRunPrompt: (prompt: string) => void
}

export default function OffersHireTab({ preselectedCandidateId, onRunPrompt }: OffersHireTabProps) {
  const {
    role,
    candidates,
    jobRequisitions,
    scorecards,
    offers,
    salaryStructures,
    recruitmentSettings,
    upsertOffer,
    updateOfferStatus,
    markCandidateConverted,
  } = useHarchiq()

  const [showForm, setShowForm] = useState(Boolean(preselectedCandidateId))
  const [candId, setCandId] = useState(preselectedCandidateId ?? candidates[2]?.id ?? candidates[0]?.id ?? '')
  const [empType, setEmpType] = useState<'Full-Time' | 'Intern' | 'Contract'>('Full-Time')
  const [structureId, setStructureId] = useState(salaryStructures[0]?.id ?? 'str-std-fte')
  const [annualCtc, setAnnualCtc] = useState('1800000')
  const [joiningDate, setJoiningDate] = useState('2027-01-20')
  const [validUntil, setValidUntil] = useState('2027-01-08')
  const [workMode, setWorkMode] = useState<WorkMode>('Hybrid')
  const [branch, setBranch] = useState('Jaipur HQ')
  const [declineTarget, setDeclineTarget] = useState<string | null>(null)
  const [declineReason, setDeclineReason] = useState<OfferRecord['declineReason']>('Compensation')

  const canDraft = role === 'hr-admin'
  const canApprove = role === 'executive'
  const canSeeCtc = role === 'hr-admin' || role === 'executive'

  const ctcNum = Number(annualCtc) || 0
  const monthlyBasic = Math.round((ctcNum * 0.5) / 12)
  const monthlyHra = Math.round((ctcNum * 0.2) / 12)
  const monthlyGross = Math.round(ctcNum / 12)
  const hasScorecard = scorecards.some((s) => s.candidateId === candId)

  const handleSaveOffer = (e: FormEvent) => {
    e.preventDefault()
    const cand = candidates.find((c) => c.id === candId)
    if (!cand) return
    upsertOffer({
      id: `OFR-${604 + offers.length}`,
      candidateId: cand.id,
      requisitionId: cand.requisitionId,
      employmentType: empType,
      proposedAnnualCtcINR: ctcNum,
      structureId,
      joiningDate,
      offerValidUntil: validUntil,
      workMode,
      branch,
      status: 'Draft',
    })
    setShowForm(false)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-[#6E6E6E]">{offers.length} offer records</span>
        {canDraft && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[12px] font-medium text-white"
          >
            {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            Draft Offer
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSaveOffer} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          {recruitmentSettings.requireScorecardBeforeOffer && !hasScorecard && (
            <div className="flex items-center gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11.5px] text-[#B45309]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Policy notice: no completed interview scorecard found for this candidate yet.
            </div>
          )}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            <select value={candId} onChange={(e) => setCandId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              {candidates.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.stage})</option>)}
            </select>
            <select value={empType} onChange={(e) => setEmpType(e.target.value as typeof empType)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              <option value="Full-Time">Full-Time</option>
              <option value="Intern">Intern</option>
              <option value="Contract">Contract</option>
            </select>
            <select value={structureId} onChange={(e) => setStructureId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              {salaryStructures.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <input type="number" placeholder="Annual CTC (INR)" value={annualCtc} onChange={(e) => setAnnualCtc(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]" />
            <input type="date" value={joiningDate} onChange={(e) => setJoiningDate(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]" />
            <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]" />
            <select value={workMode} onChange={(e) => setWorkMode(e.target.value as WorkMode)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
              <option value="Remote">Remote</option>
            </select>
            <select value={branch} onChange={(e) => setBranch(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              <option value="Jaipur HQ">Jaipur HQ</option>
              <option value="Bengaluru Hub">Bengaluru Hub</option>
              <option value="Remote">Remote</option>
            </select>
          </div>

          {ctcNum > 0 && (
            <div className="flex flex-wrap gap-4 rounded-xl bg-white px-3.5 py-2 text-[11.5px] ring-1 ring-[#EDEDED]">
              <span>Monthly Gross: <strong className="tabular-nums">{formatINR(monthlyGross)}</strong></span>
              <span>Est. Basic: <strong className="tabular-nums">{formatINR(monthlyBasic)}</strong></span>
              <span>Est. HRA: <strong className="tabular-nums">{formatINR(monthlyHra)}</strong></span>
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" className="rounded-full bg-[#0D0D0D] px-4 py-1.5 text-[12px] font-medium text-white">Save Draft Offer</button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {offers.map((offer) => {
          const cand = candidates.find((c) => c.id === offer.candidateId)
          const req = jobRequisitions.find((r) => r.id === offer.requisitionId)
          const converted = Boolean(cand?.convertedEmployeeId)

          return (
            <div key={offer.id} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-[#0D0D0D]">
                      {cand?.name ?? offer.candidateId}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                        offer.status === 'Accepted'
                          ? 'bg-[#F0FDF4] text-[#15803D]'
                          : offer.status === 'Pending Approval'
                          ? 'bg-[#FFFBEB] text-[#B45309]'
                          : offer.status === 'Declined'
                          ? 'bg-[#FEF2F2] text-[#DC2626]'
                          : 'bg-[#F4F4F4] text-[#525252]'
                      }`}
                    >
                      {offer.status}
                    </span>
                    {converted && (
                      <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-medium text-[#1A63DB]">
                        Onboarded ({cand?.convertedEmployeeId})
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-[#6E6E6E]">
                    {req?.title ?? offer.requisitionId} · {offer.branch} ({offer.workMode}) · Join {offer.joiningDate}
                  </div>
                  {canSeeCtc && (
                    <div className="mt-1 text-[12px] font-semibold tabular-nums text-[#0D0D0D]">
                      {formatINR(offer.proposedAnnualCtcINR)} / yr
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {canDraft && offer.status === 'Draft' && (
                    <button type="button" onClick={() => updateOfferStatus(offer.id, 'Pending Approval')} className="rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white">
                      Send for Approval
                    </button>
                  )}
                  {canApprove && offer.status === 'Pending Approval' && (
                    <button type="button" onClick={() => updateOfferStatus(offer.id, 'Approved')} className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white">
                      <Check className="h-3 w-3" /> Approve Offer
                    </button>
                  )}
                  {canDraft && offer.status === 'Approved' && (
                    <button type="button" onClick={() => updateOfferStatus(offer.id, 'Sent')} className="rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white">
                      Mark Sent
                    </button>
                  )}
                  {canDraft && offer.status === 'Sent' && (
                    <>
                      <button type="button" onClick={() => updateOfferStatus(offer.id, 'Accepted')} className="rounded-full bg-[#15803D] px-3 py-1 text-[11px] font-medium text-white">
                        Mark Accepted
                      </button>
                      <button type="button" onClick={() => setDeclineTarget(offer.id)} className="rounded-full border border-[#FEE2E2] px-2.5 py-1 text-[11px] text-[#DC2626]">
                        Declined
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => onRunPrompt(`Offer letter for ${cand?.name ?? 'candidate'}`)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#FAFAFA]"
                  >
                    <FileText className="h-3 w-3" /> Generate Offer Letter →
                  </button>
                  {canDraft && offer.status === 'Accepted' && !converted && (
                    <button
                      type="button"
                      onClick={() => {
                        if (cand) markCandidateConverted(cand.id, `HQ-NEW-${offer.id.slice(-3)}`)
                        onRunPrompt('Add a new employee')
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
                    >
                      <UserPlus className="h-3 w-3" /> Convert to Employee →
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {declineTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDeclineTarget(null)}>
          <div className="w-full max-w-[360px] space-y-3 rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h4 className="text-[14px] font-semibold">Record Decline Reason</h4>
            <select
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value as OfferRecord['declineReason'])}
              className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]"
            >
              <option value="Compensation">Compensation</option>
              <option value="Competing Offer">Competing Offer</option>
              <option value="Location / Mode">Location / Mode</option>
              <option value="Timeline">Timeline</option>
              <option value="Other">Other</option>
            </select>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeclineTarget(null)} className="rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[12px]">Cancel</button>
              <button
                type="button"
                onClick={() => {
                  updateOfferStatus(declineTarget, 'Declined', declineReason)
                  setDeclineTarget(null)
                }}
                className="rounded-full bg-[#DC2626] px-4 py-1.5 text-[12px] font-medium text-white"
              >
                Save Declined
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
