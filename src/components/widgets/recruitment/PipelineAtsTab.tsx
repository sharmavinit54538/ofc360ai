import { Download, Plus, Search, Star, X } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { safeExportCsv } from '../../../lib/documentEngine'
import {
  checkSkillOverlap,
  computeScorecardAverage,
  daysSince,
  findDuplicateCandidate,
  normalizeAndValidateIndianPhone,
} from '../../../lib/recruitmentEngine'
import type {
  CandidateApplication,
  CandidateSource,
  CandidateStage,
} from '../../../types/hrms'
import CandidateDetailDrawer from './CandidateDetailDrawer'

interface PipelineAtsTabProps {
  initialReqFilter?: string
  openAddInitially?: boolean
  onScheduleInterview: (candidateId: string) => void
  onDraftOffer: (candidateId: string) => void
}

const KANBAN_STAGES: CandidateStage[] = [
  'Applied',
  'Screening',
  'Technical Interview',
  'HR / Final',
  'Offer Extended',
  'Hired',
]

export default function PipelineAtsTab({
  initialReqFilter = 'All',
  openAddInitially = false,
  onScheduleInterview,
  onDraftOffer,
}: PipelineAtsTabProps) {
  const {
    role,
    currentUser,
    jobRequisitions,
    candidates,
    scorecards,
    addCandidate,
    moveCandidateStage,
    logSecurityEvent,
  } = useHarchiq()

  const [reqFilter, setReqFilter] = useState(initialReqFilter)
  const [sourceFilter, setSourceFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban')
  const [mobileStage, setMobileStage] = useState<CandidateStage>('Applied')
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null)
  const [showAdd, setShowAdd] = useState(openAddInitially)

  // Add Candidate form state
  const [cName, setCName] = useState('')
  const [cEmail, setCEmail] = useState('')
  const [cPhone, setCPhone] = useState('')
  const [cReqId, setCReqId] = useState(jobRequisitions[0]?.id ?? '')
  const [cSource, setCSource] = useState<CandidateSource>('LinkedIn')
  const [cSkills, setCSkills] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const canAdd = role === 'hr-admin' || role === 'manager'
  const canExport = role === 'hr-admin' || role === 'executive'

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase()
    return candidates.filter((c) => {
      if (role === 'manager') {
        const req = jobRequisitions.find((r) => r.id === c.requisitionId)
        if (req && req.department !== currentUser.department) return false
      }
      if (reqFilter !== 'All' && c.requisitionId !== reqFilter) return false
      if (sourceFilter !== 'All' && c.source !== sourceFilter) return false
      if (q) {
        return (
          c.name.toLowerCase().includes(q) ||
          (c.email ?? '').toLowerCase().includes(q) ||
          (c.skills ?? []).some((s) => s.toLowerCase().includes(q))
        )
      }
      return true
    })
  }, [candidates, role, jobRequisitions, currentUser.department, reqFilter, sourceFilter, search])

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId]
  )

  const handleAddCandidate = (e: FormEvent) => {
    e.preventDefault()
    setFormError(null)
    const phoneCheck = normalizeAndValidateIndianPhone(cPhone)
    if (!phoneCheck.valid) {
      setFormError('Enter a valid 10-digit Indian mobile number (e.g., 9829012345).')
      return
    }
    const dup = findDuplicateCandidate(candidates, cReqId, cEmail, phoneCheck.normalized)
    if (dup) {
      setFormError(`Duplicate found: ${dup.name} (${dup.stage}) already applied for this role.`)
      return
    }
    const today = new Date().toISOString().slice(0, 10)
    addCandidate({
      requisitionId: cReqId,
      name: cName.trim(),
      email: cEmail.trim(),
      phoneE164: phoneCheck.normalized,
      source: cSource,
      stage: 'Applied',
      appliedAt: today,
      stageEnteredAt: today,
      skills: cSkills.split(',').map((s) => s.trim()).filter(Boolean),
      consentAcceptedAt: today,
      privacyNoticeVersion: 'v1.0',
    })
    setCName('')
    setCEmail('')
    setCPhone('')
    setCSkills('')
    setShowAdd(false)
  }

  const handleExport = () => {
    safeExportCsv(
      'harchiq-ats-pipeline.csv',
      ['ID', 'Name', 'Requisition', 'Source', 'Stage', 'Applied Date'],
      filteredCandidates.map((c) => [c.id, c.name, c.requisitionId, c.source, c.stage, c.appliedAt])
    )
    logSecurityEvent('Candidate CSV Exported', `Exported ${filteredCandidates.length} rows.`)
  }

  const renderCard = (c: CandidateApplication) => {
    const req = jobRequisitions.find((r) => r.id === c.requisitionId)
    const overlap = checkSkillOverlap(req?.skillsRequired, c.skills)
    const avg = computeScorecardAverage(scorecards, c.id)
    const age = daysSince(c.stageEnteredAt)

    return (
      <div
        key={c.id}
        draggable
        onDragStart={(e) => e.dataTransfer.setData('text/plain', c.id)}
        onClick={() => setSelectedCandidateId(c.id)}
        className="cursor-pointer space-y-1.5 rounded-xl border border-[#E5E5E5] bg-white p-3 transition-colors hover:border-[#171717]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="text-[12.5px] font-semibold text-[#0D0D0D]">{c.name}</div>
          {avg !== null && (
            <span className="inline-flex shrink-0 items-center gap-0.5 text-[10.5px] font-semibold text-[#B45309]">
              <Star className="h-2.5 w-2.5 fill-[#F59E0B] text-[#F59E0B]" />
              {avg}
            </span>
          )}
        </div>
        <div className="truncate text-[11px] text-[#6E6E6E]">{req?.title ?? c.requisitionId}</div>
        <div className="flex flex-wrap items-center gap-1 text-[10px]">
          <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[#525252]">{c.source}</span>
          {overlap.total > 0 && (
            <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[#404040]">
              {overlap.matched.length}/{overlap.total} skills
            </span>
          )}
          <span className={age > 7 ? 'font-medium text-[#B45309]' : 'text-[#8E8E8E]'}>{age}d</span>
        </div>
        <select
          value={c.stage}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => moveCandidateStage(c.id, e.target.value as CandidateStage)}
          className="mt-1 w-full rounded-lg border border-[#EDEDED] bg-[#FAFAFA] px-2 py-1 text-[10.5px] text-[#404040]"
        >
          {KANBAN_STAGES.map((st) => (
            <option key={st} value={st}>Move: {st}</option>
          ))}
          <option value="Rejected">Move: Rejected</option>
          <option value="Declined">Move: Declined</option>
        </select>
      </div>
    )
  }

  return (
    <div className="space-y-4 p-4">
      {/* Filter Bar */}
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8E8E]" />
            <input
              type="text"
              placeholder="Search name, email, skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-[#E5E5E5] py-1.5 pr-3 pl-8 text-base sm:text-[12px]"
            />
          </div>
          <select
            value={reqFilter}
            onChange={(e) => setReqFilter(e.target.value)}
            className="rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
          >
            <option value="All">All Roles</option>
            {jobRequisitions.map((r) => (
              <option key={r.id} value={r.id}>{r.title}</option>
            ))}
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
          >
            <option value="All">All Sources</option>
            {(['LinkedIn', 'Naukri', 'Referral', 'Careers Page', 'Campus'] as CandidateSource[]).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <div className="hidden rounded-full bg-[#F4F4F4] p-0.5 md:flex">
            {(['kanban', 'table'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${
                  viewMode === m ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          {canExport && (
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px] font-medium"
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </button>
          )}
          {canAdd && (
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1.5 text-[11.5px] font-medium text-white"
            >
              {showAdd ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              Add Candidate
            </button>
          )}
        </div>
      </div>

      {/* Add Candidate Form */}
      {showAdd && (
        <form onSubmit={handleAddCandidate} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          {formError && <div className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-[11.5px] text-[#DC2626]">{formError}</div>}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            <input required placeholder="Full name" value={cName} onChange={(e) => setCName(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]" />
            <input required type="email" placeholder="Email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]" />
            <input required placeholder="+91 98XXXXXXXX" value={cPhone} onChange={(e) => setCPhone(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]" />
            <select value={cReqId} onChange={(e) => setCReqId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              {jobRequisitions.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
            </select>
            <select value={cSource} onChange={(e) => setCSource(e.target.value as CandidateSource)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              {(['LinkedIn', 'Naukri', 'Referral', 'Careers Page', 'Campus'] as CandidateSource[]).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <input placeholder="Skills (comma-separated)" value={cSkills} onChange={(e) => setCSkills(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]" />
          </div>
          <div className="flex justify-end">
            <button type="submit" className="rounded-full bg-[#0D0D0D] px-4 py-1.5 text-[12px] font-medium text-white">Save Candidate</button>
          </div>
        </form>
      )}

      {/* Mobile Stage Pills */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 md:hidden">
        {KANBAN_STAGES.map((st) => {
          const count = filteredCandidates.filter((c) => c.stage === st).length
          return (
            <button
              key={st}
              type="button"
              onClick={() => setMobileStage(st)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-medium ${
                mobileStage === st ? 'bg-[#0D0D0D] text-white' : 'bg-[#F4F4F4] text-[#525252]'
              }`}
            >
              {st} ({count})
            </button>
          )
        })}
      </div>

      {/* Mobile Vertical Stack */}
      <div className="space-y-2.5 md:hidden">
        {filteredCandidates.filter((c) => c.stage === mobileStage).map(renderCard)}
        {filteredCandidates.filter((c) => c.stage === mobileStage).length === 0 && (
          <div className="rounded-xl border border-dashed border-[#E5E5E5] p-6 text-center text-[12px] text-[#6E6E6E]">
            No candidates in {mobileStage}.
          </div>
        )}
      </div>

      {/* Desktop Kanban */}
      {viewMode === 'kanban' ? (
        <div className="no-scrollbar hidden gap-3 overflow-x-auto pb-2 md:flex">
          {KANBAN_STAGES.map((stage) => {
            const items = filteredCandidates.filter((c) => c.stage === stage)
            return (
              <div
                key={stage}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const id = e.dataTransfer.getData('text/plain')
                  if (id) moveCandidateStage(id, stage)
                }}
                className="w-[240px] shrink-0 space-y-2 rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-2.5"
              >
                <div className="flex items-center justify-between px-1 py-0.5 text-[11.5px] font-semibold text-[#0D0D0D]">
                  <span>{stage}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-[#6E6E6E] ring-1 ring-[#E5E5E5]">
                    {items.length}
                  </span>
                </div>
                <div className="space-y-2">{items.map(renderCard)}</div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="hidden overflow-x-auto rounded-xl border border-[#E5E5E5] md:block">
          <table className="w-full text-left text-[12px]">
            <thead className="bg-[#FAFAFA] text-[11px] text-[#6E6E6E]">
              <tr>
                <th className="px-3 py-2 font-medium">Candidate</th>
                <th className="px-3 py-2 font-medium">Role</th>
                <th className="px-3 py-2 font-medium">Source</th>
                <th className="px-3 py-2 font-medium">Stage</th>
                <th className="px-3 py-2 font-medium">Applied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDEDED]">
              {filteredCandidates.map((c) => (
                <tr key={c.id} onClick={() => setSelectedCandidateId(c.id)} className="cursor-pointer hover:bg-[#FAFAFA]">
                  <td className="px-3 py-2.5 font-medium text-[#0D0D0D]">{c.name}</td>
                  <td className="px-3 py-2.5 text-[#525252]">
                    {jobRequisitions.find((r) => r.id === c.requisitionId)?.title ?? c.requisitionId}
                  </td>
                  <td className="px-3 py-2.5 text-[#525252]">{c.source}</td>
                  <td className="px-3 py-2.5"><span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10.5px]">{c.stage}</span></td>
                  <td className="px-3 py-2.5 tabular-nums text-[#6E6E6E]">{c.appliedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedCandidate && (
        <CandidateDetailDrawer
          candidate={selectedCandidate}
          requisition={jobRequisitions.find((r) => r.id === selectedCandidate.requisitionId)}
          onClose={() => setSelectedCandidateId(null)}
          onScheduleInterview={(id) => {
            setSelectedCandidateId(null)
            onScheduleInterview(id)
          }}
          onDraftOffer={(id) => {
            setSelectedCandidateId(null)
            onDraftOffer(id)
          }}
        />
      )}
    </div>
  )
}
