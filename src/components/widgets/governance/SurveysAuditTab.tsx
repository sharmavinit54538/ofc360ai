import { Check, Download, Lock } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { safeExportCsv } from '../../../lib/documentEngine'
import {
  computePolicyAckStats,
  computeTrainingStats,
  getSafeSurveyAggregate,
} from '../../../lib/governanceEngine'

export default function SurveysAuditTab() {
  const {
    role,
    currentUser,
    employees,
    governancePolicies,
    policyAcknowledgements,
    complianceTrainings,
    trainingCompletions,
    pulseSurveys,
    complianceCalendar,
    submitPulseResponse,
    updateCalendarItem,
    logSecurityEvent,
  } = useHarchiq()

  const [subView, setSubView] = useState<'pulse' | 'calendar' | 'readiness'>('pulse')
  const [enps, setEnps] = useState(8)
  const [safety, setSafety] = useState(4)
  const [belonging, setBelonging] = useState(4)
  const [comment, setComment] = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [submitted, setSubmitted] = useState(false)

  const activeSurvey = pulseSurveys[0]
  const agg = useMemo(
    () => (activeSurvey ? getSafeSurveyAggregate(activeSurvey, deptFilter) : null),
    [activeSurvey, deptFilter]
  )

  const avgPolicyAck = useMemo(() => {
    const pub = governancePolicies.filter((p) => p.status === 'Published' && p.mandatory)
    if (pub.length === 0) return 100
    return Math.round(
      pub.reduce((s, p) => s + computePolicyAckStats(p, employees, policyAcknowledgements).pct, 0) /
        pub.length
    )
  }, [governancePolicies, employees, policyAcknowledgements])

  const avgTrainingPct = useMemo(() => {
    if (complianceTrainings.length === 0) return 100
    return Math.round(
      complianceTrainings.reduce(
        (s, t) => s + computeTrainingStats(t, employees, trainingCompletions).pct,
        0
      ) / complianceTrainings.length
    )
  }, [complianceTrainings, employees, trainingCompletions])

  const handleSubmitPulse = (e: FormEvent) => {
    e.preventDefault()
    if (!activeSurvey) return
    submitPulseResponse({
      surveyId: activeSurvey.id,
      department: currentUser.department,
      enps,
      safety,
      belonging,
      comment: comment.trim() || undefined,
    })
    setSubmitted(true)
    setComment('')
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex w-fit rounded-full bg-[#F4F4F4] p-0.5">
        <button type="button" onClick={() => setSubView('pulse')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'pulse' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Pulse Surveys
        </button>
        <button type="button" onClick={() => setSubView('calendar')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'calendar' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Compliance Calendar
        </button>
        <button type="button" onClick={() => setSubView('readiness')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'readiness' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Readiness Packet
        </button>
      </div>

      {subView === 'pulse' && activeSurvey && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <form onSubmit={handleSubmitPulse} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <div className="text-[13.5px] font-semibold text-[#0D0D0D]">{activeSurvey.title}</div>
            {submitted && <div className="rounded-lg bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">Recorded anonymously — thank you!</div>}
            <div className="space-y-1 text-[11.5px]">
              <div className="font-medium text-[#404040]">How likely are you to recommend Ofc360 as a workplace? ({enps}/10)</div>
              <input type="range" min={0} max={10} value={enps} onChange={(e) => setEnps(Number(e.target.value))} className="w-full accent-[#1A63DB]" />
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11.5px]">
              <label>Psychological Safety ({safety}/5)
                <input type="range" min={1} max={5} value={safety} onChange={(e) => setSafety(Number(e.target.value))} className="w-full accent-[#0D0D0D]" />
              </label>
              <label>Belonging ({belonging}/5)
                <input type="range" min={1} max={5} value={belonging} onChange={(e) => setBelonging(Number(e.target.value))} className="w-full accent-[#0D0D0D]" />
              </label>
            </div>
            <input placeholder="Optional anonymous comment..." value={comment} onChange={(e) => setComment(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
            <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white">Submit Anonymously</button>
          </form>

          <div className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-semibold text-[#0D0D0D]">Results Aggregate</div>
              <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 text-[11px]">
                <option value="All">All Departments</option>
                <option value="Engineering">Engineering</option>
                <option value="Sales & Growth">Sales & Growth</option>
              </select>
            </div>
            {agg?.locked ? (
              <div className="flex items-center gap-2 rounded-xl bg-[#FAFAFA] p-3 text-[11.5px] text-[#6E6E6E]">
                <Lock className="h-4 w-4 shrink-0" />
                Locked until {agg.needed} more response(s) arrive to protect anonymity (min {activeSurvey.anonymityThreshold}).
              </div>
            ) : agg ? (
              <div className="space-y-2 text-[12px]">
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-[#FAFAFA] p-2.5 text-center"><div className="text-[10px] text-[#6E6E6E]">eNPS</div><div className="text-[18px] font-semibold text-[#15803D]">{agg.enps}</div></div>
                  <div className="rounded-xl bg-[#FAFAFA] p-2.5 text-center"><div className="text-[10px] text-[#6E6E6E]">Safety</div><div className="text-[18px] font-semibold">{agg.avgSafety}</div></div>
                  <div className="rounded-xl bg-[#FAFAFA] p-2.5 text-center"><div className="text-[10px] text-[#6E6E6E]">Belonging</div><div className="text-[18px] font-semibold">{agg.avgBelonging}</div></div>
                </div>
                {agg.comments && agg.comments.length > 0 && (
                  <div className="space-y-1 pt-1">
                    {agg.comments.map((c, i) => (
                      <div key={i} className="rounded-lg bg-[#FAFAFA] px-3 py-1.5 text-[11px] text-[#404040]">“{c}”</div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {subView === 'calendar' && (
        <div className="space-y-2">
          {complianceCalendar.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-[12px]">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#0D0D0D]">{item.title}</span>
                  <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] text-[#525252]">{item.category}</span>
                </div>
                <div className="text-[11px] text-[#6E6E6E]">Due {item.dueDate} · {item.recurrence} · {item.notes}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${item.status === 'Done' ? 'bg-[#F0FDF4] text-[#15803D]' : 'bg-[#FFFBEB] text-[#B45309]'}`}>
                  {item.status}
                </span>
                {role === 'hr-admin' && item.status !== 'Done' && (
                  <button
                    type="button"
                    onClick={() => updateCalendarItem(item.id, 'Done')}
                    className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-2.5 py-1 text-[10.5px] font-medium text-white"
                  >
                    <Check className="h-3 w-3" /> Done
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {subView === 'readiness' && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3"><div className="text-[11px] text-[#6E6E6E]">Mandatory Policy Ack</div><div className="text-[20px] font-semibold tabular-nums">{avgPolicyAck}%</div></div>
            <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3"><div className="text-[11px] text-[#6E6E6E]">Training Completion</div><div className="text-[20px] font-semibold tabular-nums">{avgTrainingPct}%</div></div>
            <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3"><div className="text-[11px] text-[#6E6E6E]">Pulse Responses</div><div className="text-[20px] font-semibold tabular-nums">{activeSurvey?.responses.length ?? 0}</div></div>
            <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3"><div className="text-[11px] text-[#6E6E6E]">Open Audit Tasks</div><div className="text-[20px] font-semibold tabular-nums">{complianceCalendar.filter((c) => c.status !== 'Done').length}</div></div>
          </div>
          {(role === 'hr-admin' || role === 'executive') && (
            <button
              type="button"
              onClick={() => {
                safeExportCsv(
                  'ofc360-governance-readiness.csv',
                  ['Metric', 'Value'],
                  [
                    ['Mandatory Policy Ack %', `${avgPolicyAck}%`],
                    ['Training Completion %', `${avgTrainingPct}%`],
                    ['Pulse Responses', activeSurvey?.responses.length ?? 0],
                    ['Open Audit Tasks', complianceCalendar.filter((c) => c.status !== 'Done').length],
                  ]
                )
                logSecurityEvent('Governance Readiness Exported', 'Aggregate snapshot CSV exported.')
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] px-3.5 py-1.5 text-[11.5px] font-medium"
            >
              <Download className="h-3.5 w-3.5" /> Export Readiness CSV
            </button>
          )}
        </div>
      )}
    </div>
  )
}
