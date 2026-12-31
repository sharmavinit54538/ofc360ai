import { Lock } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useHarchiq } from '../../../data/harchiqStore'
import { getSafeExitAnalytics } from '../../../lib/offboardingEngine'

export default function ExitSurveyAlumniTab() {
  const {
    role,
    currentUser,
    exitCases,
    exitInterviews,
    offboardingPolicy,
    submitExitInterview,
    getEmployeeById,
  } = useHarchiq()

  const [subView, setSubView] = useState<'survey' | 'insights' | 'alumni'>('insights')
  const [reason, setReason] = useState('Career Growth')
  const [enjoyed, setEnjoyed] = useState('')
  const [improve, setImprove] = useState('')
  const [recommend, setRecommend] = useState<'Yes' | 'Maybe' | 'No'>('Yes')
  const [rejoin, setRejoin] = useState<'Yes' | 'Maybe' | 'No'>('Yes')
  const [saved, setSaved] = useState(false)

  const insights = useMemo(
    () =>
      getSafeExitAnalytics(
        exitInterviews,
        role,
        currentUser.department,
        offboardingPolicy.exitSurveyAnonymityThreshold
      ),
    [exitInterviews, role, currentUser.department, offboardingPolicy.exitSurveyAnonymityThreshold]
  )

  const alumni = useMemo(
    () => exitCases.filter((ec) => ec.status === 'Exited / Alumni' && ec.alumniOptIn),
    [exitCases]
  )

  const handleSurveySubmit = (e: FormEvent) => {
    e.preventDefault()
    const myCase = exitCases.find((c) => c.employeeId === currentUser.id)
    submitExitInterview({
      exitCaseId: myCase?.id ?? 'SELF-SURVEY',
      employeeId: currentUser.id,
      department: currentUser.department,
      mode: 'Self-Survey',
      primaryReason: reason,
      ratings: {
        roleClarity: 4,
        managerSupport: 4,
        growthOpportunities: 4,
        compensationFairness: 4,
        workEnvironment: 4,
      },
      wouldRecommend: recommend,
      wouldRejoin: rejoin,
      enjoyedMost: enjoyed.trim(),
      couldImprove: improve.trim(),
    })
    setSaved(true)
    setEnjoyed('')
    setImprove('')
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex w-fit rounded-full bg-[#F4F4F4] p-0.5">
        <button type="button" onClick={() => setSubView('survey')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'survey' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Exit Survey
        </button>
        {(role === 'hr-admin' || role === 'executive' || role === 'manager') && (
          <button type="button" onClick={() => setSubView('insights')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'insights' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
            Exit Insights
          </button>
        )}
        <button type="button" onClick={() => setSubView('alumni')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'alumni' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Alumni ({alumni.length})
        </button>
      </div>

      {subView === 'survey' && (
        <form onSubmit={handleSurveySubmit} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="text-[11px] text-[#6E6E6E]">
            Responses are visible only to HR & Leadership. Managers see anonymized trends only when ≥{offboardingPolicy.exitSurveyAnonymityThreshold} responses exist.
          </div>
          {saved && <div className="rounded-lg bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">Thank you — your exit survey has been recorded.</div>}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <select value={reason} onChange={(e) => setReason(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
              <option value="Career Growth">Career Growth</option>
              <option value="Compensation">Compensation</option>
              <option value="Relocation">Relocation</option>
              <option value="Higher Studies">Higher Studies</option>
              <option value="Work-Life / Personal">Work-Life / Personal</option>
            </select>
            <select value={recommend} onChange={(e) => setRecommend(e.target.value as typeof recommend)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
              <option value="Yes">Would recommend: Yes</option>
              <option value="Maybe">Would recommend: Maybe</option>
              <option value="No">Would recommend: No</option>
            </select>
            <select value={rejoin} onChange={(e) => setRejoin(e.target.value as typeof rejoin)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]">
              <option value="Yes">Would rejoin: Yes</option>
              <option value="Maybe">Would rejoin: Maybe</option>
              <option value="No">Would rejoin: No</option>
            </select>
          </div>
          <textarea rows={2} placeholder="What did you enjoy most?" value={enjoyed} onChange={(e) => setEnjoyed(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
          <textarea rows={2} placeholder="What could we improve?" value={improve} onChange={(e) => setImprove(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
          <div className="flex justify-end">
            <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white">Submit Survey</button>
          </div>
        </form>
      )}

      {subView === 'insights' && (
        insights.locked ? (
          <div className="flex items-center gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-4 text-[12px] text-[#6E6E6E]">
            <Lock className="h-4 w-4 shrink-0" />
            <span>
              Anonymity threshold active: {insights.count} response(s) in your scope — waiting for {insights.needed} more before displaying trends.
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
                <div className="text-[11px] text-[#6E6E6E]">Responses</div>
                <div className="text-[20px] font-semibold tabular-nums text-[#0D0D0D]">{insights.count}</div>
              </div>
              <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
                <div className="text-[11px] text-[#6E6E6E]">Would Recommend</div>
                <div className="text-[20px] font-semibold tabular-nums text-[#15803D]">{insights.recommendYesPct ?? 0}%</div>
              </div>
              <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
                <div className="text-[11px] text-[#6E6E6E]">Avg Manager Support</div>
                <div className="text-[20px] font-semibold tabular-nums text-[#0D0D0D]">{insights.avgRatings?.managerSupport ?? '—'} / 5</div>
              </div>
            </div>

            <div className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-4">
              <div className="mb-2 text-[12.5px] font-semibold text-[#0D0D0D]">Departure Reasons</div>
              <div className="h-[200px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={insights.reasons}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                    <XAxis dataKey="reason" tick={{ fontSize: 11, fill: '#6E6E6E' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6E6E' }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#1A63DB" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )
      )}

      {subView === 'alumni' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {alumni.map((ec) => {
            const emp = getEmployeeById(ec.employeeId)
            return (
              <div key={ec.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[13px] font-semibold text-[#0D0D0D]">{emp?.name ?? ec.employeeId}</div>
                    <div className="text-[11.5px] text-[#6E6E6E]">
                      {emp?.designation ?? 'Former Team Member'} · {emp?.department}
                    </div>
                  </div>
                  {(role === 'hr-admin' || role === 'executive') && ec.rehireEligible && (
                    <span className="rounded-full bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-medium text-[#15803D]">
                      Rehire: {ec.rehireEligible}
                    </span>
                  )}
                </div>
                {ec.personalEmail && <div className="mt-2 text-[11px] text-[#525252]">{ec.personalEmail}</div>}
                <div className="mt-1 text-[10.5px] text-[#8E8E8E]">Exited: {ec.exitCompletedAt ?? ec.approvedLastWorkingDay}</div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
