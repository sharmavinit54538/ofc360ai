import { Check, CheckCircle2, Download, Play, X } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { renderDocumentBody, safeExportCsv } from '../../../lib/documentEngine'
import {
  computePolicyAckStats,
  computeTrainingStats,
  gradeQuizSubmission,
} from '../../../lib/governanceEngine'
import type { ComplianceTraining, GovernancePolicy } from '../../../types/hrms'

export default function PoliciesTrainingTab() {
  const {
    role,
    currentUser,
    employees,
    governancePolicies,
    policyAcknowledgements,
    complianceTrainings,
    trainingCompletions,
    acknowledgePolicy,
    recordTrainingCompletion,
    logSecurityEvent,
  } = useHarchiq()

  const [subView, setSubView] = useState<'policies' | 'trainings' | 'roster'>('policies')
  const [viewingPolicy, setViewingPolicy] = useState<GovernancePolicy | null>(null)
  const [activeTraining, setActiveTraining] = useState<ComplianceTraining | null>(null)
  const [stepIdx, setStepIdx] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [quizResult, setQuizResult] = useState<{ scorePct: number; passed: boolean; code?: string } | null>(null)

  const canSeeRoster = role === 'hr-admin' || role === 'executive' || role === 'manager'

  const handleExport = () => {
    safeExportCsv(
      'ofc360-compliance-roster.csv',
      ['Policy', 'Version', 'Acknowledged', 'Total Staff', 'Completion %'],
      governancePolicies.map((p) => {
        const st = computePolicyAckStats(p, employees, policyAcknowledgements)
        return [p.title, `v${p.version}`, st.acked, st.total, `${st.pct}%`]
      })
    )
    logSecurityEvent('Compliance CSV Exported', 'Policy acknowledgement summary exported.')
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-fit rounded-full bg-[#F4F4F4] p-0.5">
          <button type="button" onClick={() => setSubView('policies')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'policies' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
            Policies ({governancePolicies.length})
          </button>
          <button type="button" onClick={() => setSubView('trainings')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'trainings' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
            Trainings ({complianceTrainings.length})
          </button>
          {canSeeRoster && (
            <button type="button" onClick={() => setSubView('roster')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'roster' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
              Tracking Roster
            </button>
          )}
        </div>
        {subView === 'roster' && (role === 'hr-admin' || role === 'executive') && (
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px] font-medium">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        )}
      </div>

      {subView === 'policies' && (
        <div className="space-y-2.5">
          {governancePolicies
            .filter((p) => p.status === 'Published' || role === 'hr-admin' || role === 'executive')
            .map((p) => {
              const myAck = policyAcknowledgements.find(
                (a) => a.policyId === p.id && a.employeeId === currentUser.id && a.version >= p.version
              )
              const stats = computePolicyAckStats(p, employees, policyAcknowledgements)
              return (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-white p-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold text-[#0D0D0D]">{p.title}</span>
                      <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] font-medium text-[#525252]">v{p.version}</span>
                      {p.mandatory && (
                        <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-medium text-[#1A63DB]">Mandatory</span>
                      )}
                      {p.status === 'Draft' && (
                        <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">Draft</span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11.5px] text-[#6E6E6E]">{p.summary}</p>
                    <div className="mt-1 text-[10.5px] text-[#8E8E8E]">
                      Effective {p.effectiveDate} · {stats.pct}% acknowledged org-wide
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingPolicy(p)}
                      className="rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px] font-medium"
                    >
                      Read
                    </button>
                    {p.status === 'Published' &&
                      (myAck ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-3 py-1 text-[11px] font-medium text-[#15803D]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Signed
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => acknowledgePolicy(p.id, p.version)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1.5 text-[11.5px] font-medium text-white"
                        >
                          <Check className="h-3 w-3" /> Acknowledge
                        </button>
                      ))}
                  </div>
                </div>
              )
            })}
        </div>
      )}

      {subView === 'trainings' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {complianceTrainings.map((t) => {
            const myComp = trainingCompletions.find(
              (c) => c.trainingId === t.id && c.employeeId === currentUser.id && c.passed
            )
            const st = computeTrainingStats(t, employees, trainingCompletions)
            return (
              <div key={t.id} className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-4">
                <div>
                  <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] font-medium text-[#525252]">{t.category}</span>
                  <h4 className="mt-2 text-[13.5px] font-semibold text-[#0D0D0D]">{t.title}</h4>
                  <p className="mt-1 text-[11px] text-[#6E6E6E]">
                    {t.durationMinutes} min · Due {t.dueDate} · {st.pct}% org done
                  </p>
                </div>
                <div className="mt-3 pt-3 border-t border-[#F4F4F4]">
                  {myComp ? (
                    <div className="text-[11px] font-medium text-[#15803D]">
                      ✓ Passed ({myComp.scorePct}%) · {myComp.certificateCode}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTraining(t)
                        setStepIdx(0)
                        setAnswers({})
                        setQuizResult(null)
                      }}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#0D0D0D] px-3 py-2 text-[11.5px] font-medium text-white"
                    >
                      <Play className="h-3 w-3" /> Start Training
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {subView === 'roster' && (
        <div className="space-y-2.5">
          {governancePolicies.filter((p) => p.status === 'Published').map((p) => {
            const st = computePolicyAckStats(p, employees, policyAcknowledgements)
            return (
              <div key={p.id} className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3.5">
                <div className="flex justify-between text-[12px]">
                  <span className="font-medium text-[#0D0D0D]">{p.title} (v{p.version})</span>
                  <span className="tabular-nums text-[#525252]">{st.acked}/{st.total} ({st.pct}%)</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#E5E5E5]">
                  <div className="h-full rounded-full bg-[#1A63DB]" style={{ width: `${st.pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Read Policy Modal */}
      {viewingPolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setViewingPolicy(null)}>
          <div className="max-h-[85dvh] w-full max-w-[560px] space-y-3 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <h4 className="text-[15px] font-semibold text-[#0D0D0D]">{viewingPolicy.title} (v{viewingPolicy.version})</h4>
              <button type="button" onClick={() => setViewingPolicy(null)} className="rounded-full p-1 hover:bg-[#F4F4F4]"><X className="h-4 w-4" /></button>
            </div>
            <div>{renderDocumentBody(viewingPolicy.body)}</div>
          </div>
        </div>
      )}

      {/* Interactive Learning + Quiz Modal */}
      {activeTraining && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4" onClick={() => setActiveTraining(null)}>
          <div className="max-h-[85dvh] w-full max-w-[500px] space-y-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#EDEDED] pb-2.5">
              <h4 className="text-[14px] font-semibold">{activeTraining.title}</h4>
              <button type="button" onClick={() => setActiveTraining(null)} className="rounded-full p-1 hover:bg-[#F4F4F4]"><X className="h-4 w-4" /></button>
            </div>

            {quizResult ? (
              <div className="space-y-3 text-center py-4">
                <div className={`text-[22px] font-semibold ${quizResult.passed ? 'text-[#15803D]' : 'text-[#DC2626]'}`}>
                  {quizResult.passed ? 'Passed!' : 'Try Again'} · {quizResult.scorePct}%
                </div>
                {quizResult.code && (
                  <div className="font-mono text-[12px] text-[#525252]">Certificate: {quizResult.code}</div>
                )}
                <button type="button" onClick={() => setActiveTraining(null)} className="rounded-full bg-[#0D0D0D] px-5 py-2 text-[12px] font-medium text-white">Done</button>
              </div>
            ) : stepIdx < activeTraining.slides.length ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-[#FAFAFA] p-4">
                  <div className="text-[10.5px] font-medium text-[#6E6E6E]">
                    Card {stepIdx + 1} of {activeTraining.slides.length}
                  </div>
                  <h5 className="mt-1 text-[14px] font-semibold text-[#0D0D0D]">
                    {activeTraining.slides[stepIdx].title}
                  </h5>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#404040]">
                    {activeTraining.slides[stepIdx].content}
                  </p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStepIdx((i) => i + 1)}
                    className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white"
                  >
                    {stepIdx + 1 === activeTraining.slides.length ? 'Start Quiz →' : 'Next Card →'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {activeTraining.questions.map((q) => (
                  <div key={q.id} className="space-y-1.5 rounded-xl bg-[#FAFAFA] p-3 text-[12px]">
                    <div className="font-medium text-[#0D0D0D]">{q.prompt}</div>
                    {q.options.map((opt, idx) => (
                      <label key={opt} className="flex items-center gap-2 text-[#404040]">
                        <input
                          type="radio"
                          name={q.id}
                          checked={answers[q.id] === idx}
                          onChange={() => setAnswers((p) => ({ ...p, [q.id]: idx }))}
                          className="accent-[#0D0D0D]"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const res = gradeQuizSubmission(activeTraining, answers)
                    let code: string | undefined
                    if (res.passed) {
                      code = `OFC-TRN-2026-${Math.floor(1000 + Math.random() * 8999)}`
                      recordTrainingCompletion({
                        trainingId: activeTraining.id,
                        employeeId: currentUser.id,
                        scorePct: res.scorePct,
                        passed: true,
                        completedAt: new Date().toISOString().slice(0, 10),
                        certificateCode: code,
                      })
                    }
                    setQuizResult({ scorePct: res.scorePct, passed: res.passed, code })
                  }}
                  className="w-full rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white"
                >
                  Submit Quiz
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
