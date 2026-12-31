import { AlertTriangle, Calendar, Check, Download, Plus, Star, X } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { detectInterviewConflict, downloadIcsFile } from '../../../lib/recruitmentEngine'
import type { InterviewRound } from '../../../types/hrms'

interface InterviewsTabProps {
  preselectedCandidateId?: string
}

export default function InterviewsTab({ preselectedCandidateId }: InterviewsTabProps) {
  const {
    role,
    currentUser,
    employees,
    candidates,
    jobRequisitions,
    interviews,
    scorecards,
    scheduleInterview,
    updateInterviewStatus,
    submitScorecard,
    logSecurityEvent,
  } = useHarchiq()

  const [subView, setSubView] = useState<'upcoming' | 'pending' | 'completed'>('upcoming')
  const [showSchedule, setShowSchedule] = useState(Boolean(preselectedCandidateId))

  // Schedule form
  const [candidateId, setCandidateId] = useState(
    preselectedCandidateId ?? candidates.find((c) => !['Hired', 'Rejected', 'Declined'].includes(c.stage))?.id ?? candidates[0]?.id ?? ''
  )
  const [roundTitle, setRoundTitle] = useState('Technical Round 1')
  const [mode, setMode] = useState<InterviewRound['mode']>('Video Call')
  const [branch, setBranch] = useState('Jaipur HQ')
  const [roomOrLink, setRoomOrLink] = useState('https://meet.google.com/ofc-interview')
  const [dateStr, setDateStr] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 2)
    return d.toISOString().slice(0, 10)
  })
  const [timeStr, setTimeStr] = useState('11:00')
  const [duration, setDuration] = useState(45)
  const [interviewerId, setInterviewerId] = useState(employees[1]?.id ?? employees[0]?.id ?? '')

  // Scorecard modal
  const [scoringRound, setScoringRound] = useState<InterviewRound | null>(null)
  const [roleSkills, setRoleSkills] = useState(4)
  const [problemSolving, setProblemSolving] = useState(4)
  const [communication, setCommunication] = useState(4)
  const [cultureAdd, setCultureAdd] = useState(4)
  const [recommendation, setRecommendation] = useState<'Strong Hire' | 'Hire' | 'Needs Discussion' | 'No Hire'>('Hire')
  const [strengths, setStrengths] = useState('')
  const [concerns, setConcerns] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const canSchedule = role === 'hr-admin' || role === 'manager'

  const scheduledStartIso = useMemo(() => {
    const dt = new Date(`${dateStr}T${timeStr}:00`)
    return Number.isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString()
  }, [dateStr, timeStr])

  const conflict = useMemo(
    () => detectInterviewConflict(interviews, [interviewerId], scheduledStartIso, duration),
    [interviews, interviewerId, scheduledStartIso, duration]
  )

  const visibleRounds = useMemo(() => {
    return interviews.filter((i) => {
      if ((role === 'employee' || role === 'it-admin') && !i.interviewerIds.includes(currentUser.id)) {
        return false
      }
      const hasScore = scorecards.some((s) => s.interviewId === i.id)
      if (subView === 'upcoming') return i.status === 'Scheduled' || i.status === 'Rescheduled'
      if (subView === 'pending') return i.status === 'Completed' && !hasScore
      return i.status === 'Completed' && hasScore
    })
  }, [interviews, scorecards, role, currentUser.id, subView])

  const showToast = (msg: string) => {
    setNotice(msg)
    setTimeout(() => setNotice(null), 2600)
  }

  const handleSchedule = (e: FormEvent) => {
    e.preventDefault()
    const cand = candidates.find((c) => c.id === candidateId)
    if (!cand) return
    scheduleInterview({
      candidateId: cand.id,
      requisitionId: cand.requisitionId,
      roundTitle: roundTitle.trim() || 'Interview Round',
      mode,
      branch: mode === 'In-Person' ? branch : undefined,
      meetingLinkOrRoom: roomOrLink.trim() || (mode === 'In-Person' ? 'Reception Desk' : 'Video Link'),
      scheduledStart: scheduledStartIso,
      durationMinutes: duration,
      interviewerIds: [interviewerId],
      status: 'Scheduled',
    })
    setShowSchedule(false)
    showToast('Interview scheduled and added to upcoming queue.')
  }

  const handleScoreSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!scoringRound) return
    submitScorecard({
      interviewId: scoringRound.id,
      candidateId: scoringRound.candidateId,
      interviewerId: currentUser.id,
      interviewerName: currentUser.name,
      roleSkills,
      problemSolving,
      communication,
      cultureAdd,
      recommendation,
      strengths: strengths.trim() || 'Solid interview performance.',
      concerns: concerns.trim(),
    })
    setScoringRound(null)
    setStrengths('')
    setConcerns('')
    showToast('Scorecard submitted and candidate average updated.')
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-fit rounded-full bg-[#F4F4F4] p-0.5">
          {(
            [
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'pending', label: 'Pending Scorecards' },
              { id: 'completed', label: 'Completed' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubView(t.id)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${
                subView === t.id ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {canSchedule && (
          <button
            type="button"
            onClick={() => setShowSchedule((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[12px] font-medium text-white"
          >
            {showSchedule ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            Schedule Interview
          </button>
        )}
      </div>

      {notice && (
        <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
          {notice}
        </div>
      )}

      {showSchedule && (
        <form onSubmit={handleSchedule} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            <select value={candidateId} onChange={(e) => setCandidateId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              {candidates.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.stage})</option>)}
            </select>
            <input value={roundTitle} onChange={(e) => setRoundTitle(e.target.value)} placeholder="Round title" className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]" />
            <select value={mode} onChange={(e) => setMode(e.target.value as InterviewRound['mode'])} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              <option value="Video Call">Video Call</option>
              <option value="In-Person">In-Person</option>
              <option value="Phone">Phone</option>
            </select>
            {mode === 'In-Person' && (
              <select value={branch} onChange={(e) => setBranch(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
                <option value="Jaipur HQ">Jaipur HQ</option>
                <option value="Bengaluru Hub">Bengaluru Hub</option>
              </select>
            )}
            <input value={roomOrLink} onChange={(e) => setRoomOrLink(e.target.value)} placeholder="Meeting link / room" className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]" />
            <select value={interviewerId} onChange={(e) => setInterviewerId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              {employees.map((e) => <option key={e.id} value={e.id}>Panel: {e.name}</option>)}
            </select>
            <input type="date" value={dateStr} onChange={(e) => setDateStr(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]" />
            <input type="time" value={timeStr} onChange={(e) => setTimeStr(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]" />
            <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              {[30, 45, 60, 90].map((m) => <option key={m} value={m}>{m} mins</option>)}
            </select>
          </div>

          {conflict && (
            <div className="flex items-center gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11.5px] text-[#B45309]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Conflict detected: selected panelist already has {conflict.roundTitle} overlapping this time.
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" className="rounded-full bg-[#0D0D0D] px-4 py-1.5 text-[12px] font-medium text-white">
              Confirm Schedule
            </button>
          </div>
        </form>
      )}

      {/* Rounds List */}
      <div className="space-y-2.5">
        {visibleRounds.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E5E5] p-6 text-center text-[12px] text-[#6E6E6E]">
            No interviews in this view.
          </div>
        ) : (
          visibleRounds.map((round) => {
            const cand = candidates.find((c) => c.id === round.candidateId)
            const req = jobRequisitions.find((r) => r.id === round.requisitionId)
            const score = scorecards.find((s) => s.interviewId === round.id)
            const dt = new Date(round.scheduledStart)

            return (
              <div key={round.id} className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5E5E5] bg-white p-3.5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13px] font-semibold text-[#0D0D0D]">
                      {cand?.name ?? round.candidateId}
                    </span>
                    <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] font-medium text-[#525252]">
                      {round.mode}
                    </span>
                    {round.linkedVisitorPassId && (
                      <span className="rounded-full bg-[#F0FDF4] px-2 py-0.5 font-mono text-[10px] text-[#15803D]">
                        Pass: {round.linkedVisitorPassId}
                      </span>
                    )}
                    {score && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                        <Star className="h-2.5 w-2.5 fill-[#F59E0B] text-[#F59E0B]" />
                        {score.recommendation}
                      </span>
                    )}
                  </div>
                  <div className="text-[11.5px] text-[#525252]">
                    {round.roundTitle} · {req?.title ?? round.requisitionId}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E6E6E]">
                    <Calendar className="h-3 w-3" />
                    <span>{dt.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                    <span>· {round.durationMinutes}m</span>
                    <span>· {round.meetingLinkOrRoom}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {cand && req && (
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(round, cand, req)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] font-medium hover:bg-[#FAFAFA]"
                    >
                      <Download className="h-3 w-3" /> .ics
                    </button>
                  )}
                  {round.mode === 'In-Person' && !round.linkedVisitorPassId && (
                    <button
                      type="button"
                      onClick={() => {
                        const passCode = `VIS-${round.id.slice(-3)}`
                        updateInterviewStatus(round.id, round.status, passCode)
                        logSecurityEvent('Interview Visitor Pre-Registered', `Pass ${passCode} issued for ${cand?.name ?? round.candidateId}.`)
                        showToast(`Visitor pass ${passCode} pre-registered for ${round.branch ?? 'HQ'}.`)
                      }}
                      className="rounded-full border border-[#DBEAFE] bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-medium text-[#1A63DB]"
                    >
                      Pre-Register Visitor Pass
                    </button>
                  )}
                  {!score && (
                    <button
                      type="button"
                      onClick={() => setScoringRound(round)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white"
                    >
                      <Check className="h-3 w-3" /> Fill Scorecard
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Scorecard Modal */}
      {scoringRound && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setScoringRound(null)}>
          <form
            onSubmit={handleScoreSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] space-y-3 rounded-2xl bg-white p-5 shadow-xl"
          >
            <h4 className="text-[14px] font-semibold text-[#0D0D0D]">
              Submit Scorecard — {scoringRound.roundTitle}
            </h4>
            {[
              { label: 'Role Skills', val: roleSkills, set: setRoleSkills },
              { label: 'Problem Solving', val: problemSolving, set: setProblemSolving },
              { label: 'Communication', val: communication, set: setCommunication },
              { label: 'Culture Add', val: cultureAdd, set: setCultureAdd },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between text-[12px]">
                <span className="text-[#404040]">{row.label}</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => row.set(n)}
                      className={`h-7 w-7 rounded-full text-[11px] font-semibold ${
                        row.val >= n ? 'bg-[#0D0D0D] text-white' : 'bg-[#F4F4F4] text-[#6E6E6E]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <select
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value as typeof recommendation)}
              className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]"
            >
              <option value="Strong Hire">Strong Hire</option>
              <option value="Hire">Hire</option>
              <option value="Needs Discussion">Needs Discussion</option>
              <option value="No Hire">No Hire</option>
            </select>
            <textarea rows={2} placeholder="Key strengths..." value={strengths} onChange={(e) => setStrengths(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
            <textarea rows={2} placeholder="Concerns / areas to probe..." value={concerns} onChange={(e) => setConcerns(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setScoringRound(null)} className="rounded-full border border-[#E5E5E5] px-4 py-1.5 text-[12px]">Cancel</button>
              <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white">Submit</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
