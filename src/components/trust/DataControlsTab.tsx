import { CheckCircle2, Download, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ROLE_META, useHarchiq } from '../../data/harchiqStore'
import type { PrivacyRequestType } from '../../types/hrms'

export const CONTROLS_TOC = [
  { id: 'ctrl-consents', label: 'Consent Management' },
  { id: 'ctrl-export', label: 'Export My Data' },
  { id: 'ctrl-request', label: 'Privacy Request' },
  { id: 'ctrl-activity', label: 'Security Activity' },
]

export default function DataControlsTab() {
  const {
    role,
    currentUser,
    faceEnrollments,
    resetFaceEnrollment,
    userConsents,
    updateUserConsent,
    attendancePunches,
    leaveRequests,
    assets,
    assetRequests,
    announcementReceipts,
    announcementComments,
    reimbursements,
    taxDeclarations,
    salaryRevisions,
    issuedDocuments,
    idCards,
    candidates,
    objectives,
    performanceReviews,
    kudosPosts,
    oneOnOnes,
    greetingPrefs,
    exitCases,
    clearanceTasks,
    policyAcknowledgements,
    trainingCompletions,
    coiRecords,
    privacyRequests,
    submitPrivacyRequest,
    updatePrivacyRequestStatus,
    securityEvents,
    logSecurityEvent,
    getEmployeeById,
  } = useHarchiq()

  const [confirmDeleteFace, setConfirmDeleteFace] = useState(false)
  const [reqType, setReqType] = useState<PrivacyRequestType>('Access Copy')
  const [reqMessage, setReqMessage] = useState('')
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null)
  const [exportedNotice, setExportedNotice] = useState(false)

  const consent = userConsents[currentUser.id] ?? {
    punchLocationConsent: true,
    voiceInputConsent: true,
    updatedAt: 'Default',
  }
  const enrolled = faceEnrollments[currentUser.id]
  const canReviewRequests = role === 'hr-admin' || role === 'it-admin'

  const handleDownloadJson = () => {
    const myData = {
      exportedAt: new Date().toISOString(),
      profile: {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
        department: currentUser.department,
        designation: currentUser.designation,
        role: currentUser.role,
        location: currentUser.location,
        workMode: currentUser.workMode,
        joiningDate: currentUser.joiningDate,
        leaveBalance: currentUser.leaveBalance,
      },
      consents: consent,
      faceEnrolled: Boolean(enrolled),
      attendancePunches: attendancePunches.filter((p) => p.employeeId === currentUser.id),
      leaveRequests: leaveRequests.filter((l) => l.employeeId === currentUser.id),
      assignedAssets: assets
        .filter((a) => a.assignedToEmployeeId === currentUser.id)
        .map((a) => ({ id: a.id, name: a.name, category: a.category, model: a.model, serialNumber: a.serialNumber, status: a.status })),
      assetRequests: assetRequests.filter((r) => r.employeeId === currentUser.id),
      announcementReceipts: announcementReceipts.filter((r) => r.employeeId === currentUser.id),
      announcementComments: announcementComments.filter((c) => c.employeeId === currentUser.id),
      reimbursements: reimbursements.filter((r) => r.employeeId === currentUser.id),
      taxDeclaration: taxDeclarations.find((t) => t.employeeId === currentUser.id) ?? null,
      salaryRevisions: salaryRevisions.filter((r) => r.employeeId === currentUser.id),
      myIssuedDocuments: issuedDocuments
        .filter((d) => d.employeeId === currentUser.id && d.status === 'Issued')
        .map((d) => ({
          refNumber: d.refNumber,
          documentType: d.documentType,
          issuedDate: d.issuedDate,
          status: d.status,
        })),
      myIdCards: idCards
        .filter((c) => c.employeeId === currentUser.id)
        .map((c) => ({
          cardNumber: c.cardNumber,
          cardType: c.cardType,
          status: c.status,
          validThru: c.validThru,
        })),
      mySubmittedReferrals: candidates
        .filter((c) => c.source === 'Referral' && c.referredByEmployeeId === currentUser.id)
        .map((c) => ({
          id: c.id,
          name: c.name,
          requisitionId: c.requisitionId,
          stage: c.stage,
          appliedAt: c.appliedAt,
        })),
      myGoals: objectives.filter((o) => o.ownerEmployeeId === currentUser.id),
      myPerformanceReviews: performanceReviews
        .filter((r) => r.employeeId === currentUser.id)
        .map((r) => ({
          cycleId: r.cycleId,
          status: r.status,
          selfSummary: r.selfSummary,
          finalRating: r.status === 'Finalized & Shared' ? r.calibratedRating ?? r.goalScoreAuto : null,
        })),
      myKudos: kudosPosts.filter(
        (k) => k.toEmployeeId === currentUser.id || k.fromEmployeeId === currentUser.id
      ),
      greetingPreferences: greetingPrefs,
      myExitCase: exitCases
        .filter((e) => e.employeeId === currentUser.id)
        .map((e) => ({
          id: e.id,
          status: e.status,
          resignationDate: e.resignationDate,
          proposedLastWorkingDay: e.proposedLastWorkingDay,
        })),
      myClearanceProgress: clearanceTasks
        .filter((t) => exitCases.some((e) => e.id === t.exitCaseId && e.employeeId === currentUser.id))
        .map((t) => ({ department: t.department, title: t.title, status: t.status })),
      myPolicyAcknowledgements: policyAcknowledgements.filter((a) => a.employeeId === currentUser.id),
      myTrainingCompletions: trainingCompletions.filter((c) => c.employeeId === currentUser.id),
      myCoiDisclosures: coiRecords.filter((r) => r.employeeId === currentUser.id),
      mySharedOneOnOnes: oneOnOnes
        .filter((m) => m.employeeId === currentUser.id)
        .map((m) => ({
          title: m.title,
          scheduledAt: m.scheduledAt,
          sharedAgenda: m.sharedAgenda,
          actionItems: m.actionItems,
          sharedSummary: m.sharedSummary,
        })),
    }

    const blob = new Blob([JSON.stringify(myData, null, 2)], {
      type: 'application/json;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `ofc360-my-data-${currentUser.id.toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
    logSecurityEvent('Data Exported', `Personal JSON export downloaded by ${currentUser.id}.`)
    setExportedNotice(true)
    setTimeout(() => setExportedNotice(false), 2400)
  }

  const handleSubmitRequest = (e: FormEvent) => {
    e.preventDefault()
    const ticket = submitPrivacyRequest(currentUser.id, reqType, reqMessage)
    setReqMessage('')
    setSubmittedTicket(ticket.id)
    setTimeout(() => setSubmittedTicket(null), 4000)
  }

  return (
    <div className="space-y-9 text-[15px] leading-[1.7] text-[#404040]">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold tracking-[-0.025em] text-[#0D0D0D] sm:text-[32px]">
            My Data & Controls
          </h1>
          <p className="mt-1 text-[14px] text-[#6E6E6E]">
            Live privacy controls wired straight to your current workspace session.
          </p>
        </div>
        <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-3 py-1 text-[12px] font-medium text-[#0D0D0D]">
          {currentUser.name} · {ROLE_META[role].label}
        </span>
      </header>

      {/* Consent Management */}
      <section id="ctrl-consents" className="scroll-mt-24 space-y-3">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">Consent Management</h2>

        {/* Face Enrollment Card */}
        <div className="rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
                  Face Attendance Enrollment
                </h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    enrolled
                      ? 'bg-[#F0FDF4] text-[#15803D]'
                      : 'border border-[#E5E5E5] bg-white text-[#6E6E6E]'
                  }`}
                >
                  {enrolled ? 'Enrolled' : 'Not Enrolled'}
                </span>
              </div>
              <p className="mt-1 text-[12px] text-[#525252]">
                Optional reference selfie used only during Smart Attendance punch verification.
              </p>
            </div>

            {enrolled && !confirmDeleteFace && (
              <button
                type="button"
                onClick={() => setConfirmDeleteFace(true)}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-[#FECACA] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#DC2626] hover:bg-[#FEF2F2] sm:min-h-[34px] sm:w-auto"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete My Enrolled Face
              </button>
            )}
          </div>

          {enrolled && confirmDeleteFace && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[12px] text-[#991B1B]">
              <span>Remove your enrolled face reference immediately?</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteFace(false)}
                  className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] font-medium text-[#0D0D0D]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetFaceEnrollment(currentUser.id)
                    setConfirmDeleteFace(false)
                  }}
                  className="rounded-full bg-[#DC2626] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#B91C1C]"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Punch Location Toggle */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-4">
          <div>
            <h3 className="text-[14px] font-semibold text-[#0D0D0D]">On-Demand Punch Location</h3>
            <p className="mt-0.5 text-[12px] text-[#525252]">
              Allow GPS read once when checking in or out (no background tracking).
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={consent.punchLocationConsent}
            onClick={() =>
              updateUserConsent(currentUser.id, {
                punchLocationConsent: !consent.punchLocationConsent,
              })
            }
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
              consent.punchLocationConsent ? 'bg-[#15803D]' : 'bg-[#D4D4D4]'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                consent.punchLocationConsent ? 'left-[22px]' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {/* Voice Input Toggle */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-4">
          <div>
            <h3 className="text-[14px] font-semibold text-[#0D0D0D]">Voice Input Features</h3>
            <p className="mt-0.5 text-[12px] text-[#525252]">
              Enable quick dictation and real-time Live Voice Mode access.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={consent.voiceInputConsent}
            onClick={() =>
              updateUserConsent(currentUser.id, {
                voiceInputConsent: !consent.voiceInputConsent,
              })
            }
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
              consent.voiceInputConsent ? 'bg-[#15803D]' : 'bg-[#D4D4D4]'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                consent.voiceInputConsent ? 'left-[22px]' : 'left-0.5'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Export My Data */}
      <section id="ctrl-export" className="scroll-mt-24">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#0D0D0D]">Export My Data</h2>
            <p className="mt-1 text-[12px] text-[#525252]">
              Downloads a JSON file scoped strictly to your own profile, punches, leaves, and consents.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#1554BE] sm:min-h-[36px] sm:w-auto"
          >
            {exportedNotice ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Downloaded
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                Download My Data (JSON)
              </>
            )}
          </button>
        </div>
      </section>

      {/* Privacy / Data Request Form */}
      <section id="ctrl-request" className="scroll-mt-24 space-y-4">
        <form
          onSubmit={handleSubmitRequest}
          className="rounded-2xl border border-[#E5E5E5] bg-white p-5"
        >
          <h2 className="text-[16px] font-semibold text-[#0D0D0D]">
            Submit Privacy / Data Request
          </h2>
          <p className="mt-1 text-[12px] text-[#6E6E6E]">
            Exercise your data rights or contact the Grievance Officer with a tracked ticket.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-medium text-[#525252]">Request Type</label>
              <select
                value={reqType}
                onChange={(e) => setReqType(e.target.value as PrivacyRequestType)}
                className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-[13px] text-[#0D0D0D] focus:border-[#171717] focus:outline-none"
              >
                <option value="Access Copy">Access Copy</option>
                <option value="Correct Record">Correct Record</option>
                <option value="Withdraw Consent">Withdraw Consent</option>
                <option value="Delete Account Data">Delete Account Data</option>
                <option value="Raise Grievance">Raise Grievance</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-[#525252]">Message</label>
              <input
                type="text"
                value={reqMessage}
                onChange={(e) => setReqMessage(e.target.value)}
                placeholder="Briefly describe your request..."
                className="mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-[13px] text-[#0D0D0D] placeholder-[#8E8E8E] focus:border-[#171717] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            {submittedTicket ? (
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#15803D]">
                <CheckCircle2 className="h-4 w-4" />
                Submitted ticket {submittedTicket}
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="rounded-full bg-[#0D0D0D] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#262626]"
            >
              Submit Request
            </button>
          </div>
        </form>

        {/* Review Queue for HR Admin & IT Admin */}
        {canReviewRequests && privacyRequests.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white">
            <div className="border-b border-[#EDEDED] bg-[#F9F9F8] px-4 py-2.5 text-[12px] font-semibold text-[#0D0D0D]">
              Admin Privacy Request Queue ({privacyRequests.length})
            </div>
            <div className="divide-y divide-[#F4F4F4]">
              {privacyRequests.map((r) => {
                const emp = getEmployeeById(r.employeeId)
                return (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[12px]"
                  >
                    <div>
                      <div className="font-medium text-[#0D0D0D]">
                        {r.id} · {r.type} — {emp?.name ?? r.employeeId}
                      </div>
                      <div className="text-[11px] text-[#6E6E6E]">{r.message}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[11px] font-medium text-[#525252]">
                        {r.status}
                      </span>
                      {r.status === 'Submitted' && (
                        <button
                          type="button"
                          onClick={() => updatePrivacyRequestStatus(r.id, 'Reviewed')}
                          className="rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] hover:bg-[#F4F4F4]"
                        >
                          Mark Reviewed
                        </button>
                      )}
                      {r.status !== 'Resolved' && (
                        <button
                          type="button"
                          onClick={() => updatePrivacyRequestStatus(r.id, 'Resolved')}
                          className="rounded-full bg-[#171717] px-2.5 py-1 text-[11px] text-white hover:opacity-90"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </section>

      {/* Live Session Security Activity Feed */}
      <section id="ctrl-activity" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">
          Live Session Security Activity
        </h2>
        <div className="mt-3 divide-y divide-[#F4F4F4] rounded-2xl border border-[#E5E5E5] bg-white">
          {securityEvents.map((ev) => (
            <div key={ev.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-[12px]">
              <div>
                <span className="font-medium text-[#0D0D0D]">{ev.action}</span>
                <span className="mx-1.5 text-[#D4D4D4]">·</span>
                <span className="text-[#525252]">{ev.detail}</span>
              </div>
              <span className="text-[11px] tabular-nums text-[#8E8E8E]">
                {ev.actorName} · {ev.timestamp}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
