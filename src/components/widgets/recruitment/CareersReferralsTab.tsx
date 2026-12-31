import { ShieldCheck, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { normalizeAndValidateIndianPhone } from '../../../lib/recruitmentEngine'

export default function CareersReferralsTab() {
  const {
    role,
    currentUser,
    jobRequisitions,
    candidates,
    recruitmentSettings,
    addCandidate,
    updateRecruitmentSettings,
    purgeExpiredRejectedCandidates,
  } = useHarchiq()

  const [subView, setSubView] = useState<'referrals' | 'careers' | 'privacy'>('referrals')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [reqId, setReqId] = useState(jobRequisitions[0]?.id ?? '')
  const [note, setNote] = useState('')
  const [consent, setConsent] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [purgedMsg, setPurgedMsg] = useState<string | null>(null)

  const publishedRoles = useMemo(
    () => jobRequisitions.filter((r) => r.status === 'Open' && r.publishOnCareers),
    [jobRequisitions]
  )

  const myReferrals = useMemo(
    () => candidates.filter((c) => c.source === 'Referral' && c.referredByEmployeeId === currentUser.id),
    [candidates, currentUser.id]
  )

  const expiredRejectedCount = useMemo(() => {
    const cutoff = Date.now() - recruitmentSettings.candidateRetentionDays * 86400000
    return candidates.filter(
      (c) =>
        (c.stage === 'Rejected' || c.stage === 'Declined') &&
        !c.piiPurgedAt &&
        new Date(c.appliedAt).getTime() < cutoff
    ).length
  }, [candidates, recruitmentSettings.candidateRetentionDays])

  const submitForm = (e: FormEvent, source: 'Referral' | 'Careers Page') => {
    e.preventDefault()
    if (!consent) {
      setFeedback('Please confirm privacy consent before submitting.')
      return
    }
    const phoneCheck = normalizeAndValidateIndianPhone(phone)
    if (!phoneCheck.valid) {
      setFeedback('Enter a valid 10-digit Indian mobile number.')
      return
    }
    const today = new Date().toISOString().slice(0, 10)
    addCandidate({
      requisitionId: reqId,
      name: name.trim(),
      email: email.trim(),
      phoneE164: phoneCheck.normalized,
      source,
      stage: 'Applied',
      appliedAt: today,
      stageEnteredAt: today,
      referredByEmployeeId: source === 'Referral' ? currentUser.id : undefined,
      statusNote: note.trim() || undefined,
      consentAcceptedAt: today,
      privacyNoticeVersion: 'v1.0',
    })
    setName('')
    setEmail('')
    setPhone('')
    setNote('')
    setConsent(false)
    setFeedback(
      source === 'Referral'
        ? 'Referral submitted and added to the ATS pipeline.'
        : 'Application received! Added to Pipeline (ATS).'
    )
    setTimeout(() => setFeedback(null), 3000)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap gap-1 rounded-full bg-[#F4F4F4] p-0.5 w-fit">
        <button type="button" onClick={() => setSubView('referrals')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'referrals' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Employee Referrals
        </button>
        <button type="button" onClick={() => setSubView('careers')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'careers' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Public Careers Preview
        </button>
        {role === 'hr-admin' && (
          <button type="button" onClick={() => setSubView('privacy')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'privacy' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
            Privacy & Retention
          </button>
        )}
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
          {feedback}
        </div>
      )}

      {subView === 'referrals' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <form onSubmit={(e) => submitForm(e, 'Referral')} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <h4 className="text-[13px] font-semibold text-[#0D0D0D]">Refer a Friend</h4>
            <select value={reqId} onChange={(e) => setReqId(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
              {publishedRoles.map((r) => <option key={r.id} value={r.id}>{r.title} ({r.branch})</option>)}
            </select>
            <input required placeholder="Candidate full name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
              <input required placeholder="+91 98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
            </div>
            <textarea rows={2} placeholder="Why I recommend them..." value={note} onChange={(e) => setNote(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
            <label className="flex items-start gap-2 text-[11px] text-[#525252]">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#0D0D0D]" />
              I confirm my referral agreed to share these contact details for hiring evaluation.
            </label>
            <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white">Submit Referral</button>
          </form>

          <div className="space-y-2.5">
            <h4 className="text-[13px] font-semibold text-[#0D0D0D]">My Referrals ({myReferrals.length})</h4>
            {myReferrals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E5E5E5] p-5 text-[12px] text-[#6E6E6E]">
                You haven’t submitted any referrals yet.
              </div>
            ) : (
              myReferrals.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl border border-[#E5E5E5] bg-white p-3">
                  <div>
                    <div className="text-[12.5px] font-semibold text-[#0D0D0D]">{r.name}</div>
                    <div className="text-[11px] text-[#6E6E6E]">
                      {jobRequisitions.find((j) => j.id === r.requisitionId)?.title ?? r.requisitionId}
                    </div>
                  </div>
                  <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[10.5px] font-medium text-[#404040]">
                    {r.stage}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subView === 'careers' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5 text-center">
            <div className="text-[11px] font-medium text-[#6E6E6E]">careers.harchiq.com (Preview Mode)</div>
            <h3 className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">Join Harchiq</h3>
            <p className="mx-auto mt-1 max-w-[520px] text-[12.5px] text-[#525252]">
              {recruitmentSettings.careersBannerText}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {publishedRoles.map((r) => (
              <div key={r.id} className="rounded-xl border border-[#E5E5E5] bg-white p-4">
                <div className="text-[13.5px] font-semibold text-[#0D0D0D]">{r.title}</div>
                <div className="text-[11.5px] text-[#6E6E6E]">{r.department} · {r.branch} · {r.workMode ?? 'Hybrid'}</div>
                <p className="mt-2 text-[11.5px] text-[#525252]">{r.descriptionSummary}</p>
              </div>
            ))}
          </div>
          <form onSubmit={(e) => submitForm(e, 'Careers Page')} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <h4 className="text-[13px] font-semibold">Quick Apply (Preview)</h4>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <select value={reqId} onChange={(e) => setReqId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
                {publishedRoles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
              </select>
              <input required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
              <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
              <input required placeholder="+91 98XXXXXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
            </div>
            <label className="flex items-start gap-2 text-[11px] text-[#525252]">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#0D0D0D]" />
              <span>{recruitmentSettings.candidatePrivacyNotice} (Retained {recruitmentSettings.candidateRetentionDays} days.)</span>
            </label>
            <button type="submit" className="rounded-full bg-[#0D0D0D] px-4 py-2 text-[12px] font-medium text-white">Apply Now</button>
          </form>
        </div>
      )}

      {subView === 'privacy' && role === 'hr-admin' && (
        <div className="space-y-4 rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-4">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0D0D0D]">
            <ShieldCheck className="h-4 w-4 text-[#1A63DB]" />
            Candidate Privacy & Retention Controls
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-[11.5px] text-[#525252]">
              Rejected Candidate Retention Window
              <select
                value={recruitmentSettings.candidateRetentionDays}
                onChange={(e) =>
                  updateRecruitmentSettings({
                    candidateRetentionDays: Number(e.target.value) as 90 | 180 | 365,
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]"
              >
                <option value={90}>90 days</option>
                <option value={180}>180 days</option>
                <option value={365}>365 days</option>
              </select>
            </label>
            <label className="flex items-center gap-2 pt-5 text-[12px] text-[#404040]">
              <input
                type="checkbox"
                checked={recruitmentSettings.requireScorecardBeforeOffer}
                onChange={(e) =>
                  updateRecruitmentSettings({ requireScorecardBeforeOffer: e.target.checked })
                }
                className="accent-[#0D0D0D]"
              />
              Warn if drafting offer without scorecard
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-white p-3.5">
            <div className="text-[12px] text-[#525252]">
              Expired rejected/declined candidates eligible for anonymization:{' '}
              <strong className="text-[#0D0D0D]">{expiredRejectedCount}</strong>
            </div>
            <button
              type="button"
              onClick={() => {
                const count = purgeExpiredRejectedCandidates()
                setPurgedMsg(`Anonymized ${count} expired candidate record(s).`)
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FEE2E2] bg-[#FEF2F2] px-3.5 py-1.5 text-[11.5px] font-medium text-[#DC2626]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Purge Expired PII
            </button>
          </div>
          {purgedMsg && <div className="text-[12px] text-[#15803D]">{purgedMsg}</div>}
        </div>
      )}
    </div>
  )
}
