import { Check, Megaphone, Plus, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeNoticeLastWorkingDay } from '../../../lib/offboardingEngine'
import type { ExitCase, ExitInitiationType } from '../../../types/hrms'

interface ResignationsTabProps {
  onRunPrompt: (prompt: string) => void
}

export default function ResignationsTab({ onRunPrompt }: ResignationsTabProps) {
  const {
    role,
    currentUser,
    employees,
    exitCases,
    offboardingPolicy,
    upsertExitCase,
    getEmployeeById,
  } = useHarchiq()

  const [showResignForm, setShowResignForm] = useState(false)
  const [targetEmpId, setTargetEmpId] = useState(currentUser.id)
  const [initType, setInitType] = useState<ExitInitiationType>('Voluntary Resignation')
  const [reasonCategory, setReasonCategory] = useState<ExitCase['reasonCategory']>('Career Growth')
  const [reasonNote, setReasonNote] = useState('')
  const [earlyRelease, setEarlyRelease] = useState(false)
  const [earlyReason, setEarlyReason] = useState('')
  const [farewellConsent, setFarewellConsent] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const isHr = role === 'hr-admin'
  const isExec = role === 'executive'

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const today = new Date().toISOString().slice(0, 10)
    const isConfidential = initType === 'Involuntary / Termination' || initType === 'Absconding'
    const proposedLwd = computeNoticeLastWorkingDay(
      today,
      offboardingPolicy.defaultNoticeDaysConfirmed
    )
    const ec: ExitCase = {
      id: `EX-2026-${String(20 + exitCases.length).padStart(3, '0')}`,
      employeeId: isHr ? targetEmpId : currentUser.id,
      initiationType: isHr ? initType : 'Voluntary Resignation',
      confidential: isConfidential,
      reasonCategory,
      reasonNote: reasonNote.trim(),
      resignationDate: today,
      policyNoticeDays: offboardingPolicy.defaultNoticeDaysConfirmed,
      proposedLastWorkingDay: proposedLwd,
      earlyReleaseRequested: earlyRelease,
      earlyReleaseReason: earlyRelease ? earlyReason.trim() : undefined,
      buyoutDecision: earlyRelease ? 'Pending' : 'Served Full',
      status: isConfidential ? 'Clearance Pending' : 'Pending Manager',
      backfillRequested: false,
      farewellConsent: isConfidential ? false : farewellConsent,
      alumniOptIn: false,
    }
    upsertExitCase(ec)
    setShowResignForm(false)
    setReasonNote('')
    setNotice(`Submitted ${ec.id}.`)
    setTimeout(() => setNotice(null), 2600)
  }

  const visibleCases = exitCases.filter((ec) => {
    if (ec.confidential && !isHr && !isExec) return false
    if (role === 'employee' || role === 'it-admin') return ec.employeeId === currentUser.id
    return true
  })

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-[#6E6E6E]">
          Standard notice policy: {offboardingPolicy.defaultNoticeDaysConfirmed} days (confirmed)
        </span>
        <button
          type="button"
          onClick={() => {
            setTargetEmpId(currentUser.id)
            setInitType('Voluntary Resignation')
            setShowResignForm((v) => !v)
          }}
          className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[12px] font-medium text-white"
        >
          {showResignForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {isHr ? 'Initiate Exit / Resignation' : 'Submit Resignation'}
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
          {notice}
        </div>
      )}

      {showResignForm && (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {isHr && (
              <>
                <select value={targetEmpId} onChange={(e) => setTargetEmpId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
                  {employees.map((e) => <option key={e.id} value={e.id}>{e.name} ({e.id})</option>)}
                </select>
                <select value={initType} onChange={(e) => setInitType(e.target.value as ExitInitiationType)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
                  <option value="Voluntary Resignation">Voluntary Resignation</option>
                  <option value="Contract End">Contract End</option>
                  <option value="Involuntary / Termination">Involuntary / Termination (Confidential)</option>
                  <option value="Mutual Separation">Mutual Separation</option>
                  <option value="Retirement">Retirement</option>
                </select>
              </>
            )}
            <select value={reasonCategory} onChange={(e) => setReasonCategory(e.target.value as ExitCase['reasonCategory'])} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px] sm:col-span-2">
              {(['Career Growth', 'Compensation', 'Relocation', 'Higher Studies', 'Work-Life / Personal', 'Role Fit', 'Contract Complete', 'Policy / Performance', 'Other'] as const).map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Reason / handover note..."
            value={reasonNote}
            onChange={(e) => setReasonNote(e.target.value)}
            className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]"
          />
          {offboardingPolicy.allowEarlyReleaseRequest && initType === 'Voluntary Resignation' && (
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[12px] text-[#404040]">
                <input type="checkbox" checked={earlyRelease} onChange={(e) => setEarlyRelease(e.target.checked)} className="accent-[#0D0D0D]" />
                Request early release / notice buyout review
              </label>
              {earlyRelease && (
                <input
                  type="text"
                  placeholder="Preferred early release reason..."
                  value={earlyReason}
                  onChange={(e) => setEarlyReason(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]"
                />
              )}
              <label className="flex items-center gap-2 text-[12px] text-[#404040]">
                <input type="checkbox" checked={farewellConsent} onChange={(e) => setFarewellConsent(e.target.checked)} className="accent-[#0D0D0D]" />
                I opt in to an internal farewell announcement
              </label>
            </div>
          )}
          <div className="flex justify-end">
            <button type="submit" className="rounded-full bg-[#0D0D0D] px-4 py-2 text-[12px] font-medium text-white">
              Submit Request
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {visibleCases.map((ec) => {
          const emp = getEmployeeById(ec.employeeId)
          return (
            <div key={ec.id} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-[13px] font-semibold text-[#0D0D0D]">
                    {emp?.name ?? ec.employeeId} · {ec.reasonCategory}
                  </div>
                  <div className="text-[11.5px] text-[#6E6E6E]">
                    {ec.initiationType} · Proposed LWD: {ec.proposedLastWorkingDay} · Status: {ec.status}
                  </div>
                  {ec.earlyReleaseRequested && (
                    <div className="mt-1 text-[11px] font-medium text-[#B45309]">
                      Early release requested ({ec.buyoutDaysProposed ?? 0}d buyout · {ec.buyoutDecision ?? 'Pending'})
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(isHr || isExec) && ec.earlyReleaseRequested && ec.buyoutDecision === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => upsertExitCase({ ...ec, buyoutDecision: 'Waived' })}
                      className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
                    >
                      <Check className="h-3 w-3" /> Waive Notice
                    </button>
                  )}
                  {isHr && ec.initiationType === 'Voluntary Resignation' && !ec.backfillRequested && (
                    <button
                      type="button"
                      onClick={() => {
                        upsertExitCase({ ...ec, backfillRequested: true })
                        onRunPrompt('Create job')
                      }}
                      className="rounded-full border border-[#E5E5E5] px-3 py-1 text-[11px] font-medium"
                    >
                      Request Backfill →
                    </button>
                  )}
                  {isHr && ec.initiationType === 'Voluntary Resignation' && ec.farewellConsent && !ec.confidential && (
                    <button
                      type="button"
                      onClick={() => onRunPrompt('Announcements')}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px]"
                    >
                      <Megaphone className="h-3 w-3" /> Farewell Draft
                    </button>
                  )}
                  {ec.employeeId === currentUser.id && !['Exited / Alumni', 'Withdrawn'].includes(ec.status) && (
                    <button
                      type="button"
                      onClick={() => upsertExitCase({ ...ec, status: 'Withdrawn' })}
                      className="rounded-full border border-[#FEE2E2] px-2.5 py-1 text-[11px] text-[#DC2626]"
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
