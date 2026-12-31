import {
  Check,
  Copy,
  ExternalLink,
  Megaphone,
  PauseCircle,
  Plus,
  X,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { DEPARTMENTS, formatINRCompact, useHarchiq } from '../../../data/harchiqStore'
import { daysSince } from '../../../lib/recruitmentEngine'
import type { DepartmentName, JobRequisition, WorkMode } from '../../../types/hrms'

interface JobsRequisitionsTabProps {
  openCreateInitially?: boolean
  onViewPipeline: (reqId: string) => void
  onRunPrompt: (prompt: string) => void
}

export default function JobsRequisitionsTab({
  openCreateInitially = false,
  onViewPipeline,
  onRunPrompt,
}: JobsRequisitionsTabProps) {
  const {
    role,
    currentUser,
    jobRequisitions,
    candidates,
    upsertJobRequisition,
    updateRequisitionStatus,
  } = useHarchiq()

  const [showForm, setShowForm] = useState(openCreateInitially)
  const [title, setTitle] = useState('')
  const [department, setDepartment] = useState<DepartmentName>('Engineering')
  const [branch, setBranch] = useState('Jaipur HQ')
  const [workMode, setWorkMode] = useState<WorkMode>('Hybrid')
  const [openings, setOpenings] = useState('1')
  const [experienceRange, setExperienceRange] = useState('2–5 years')
  const [budgetAnnual, setBudgetAnnual] = useState('1800000')
  const [skillsText, setSkillsText] = useState('')
  const [summary, setSummary] = useState('')
  const [publishOnCareers, setPublishOnCareers] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const canCreate = role === 'hr-admin' || role === 'manager'
  const canApprove = role === 'executive'
  const canToggleCareers = role === 'hr-admin' || role === 'executive'
  const canViewBudget = role === 'hr-admin' || role === 'executive'

  const visibleJobs = useMemo(() => {
    if (role === 'manager') {
      return jobRequisitions.filter((r) => r.department === currentUser.department)
    }
    return jobRequisitions
  }, [jobRequisitions, role, currentUser.department])

  const openRolesCount = visibleJobs.filter((j) => j.status === 'Open').length
  const totalOpenings = visibleJobs.filter((j) => j.status === 'Open').reduce((s, j) => s + j.openings, 0)
  const pendingApprovals = visibleJobs.filter((j) => j.approvalStatus === 'Pending Approval').length
  const publishedCount = visibleJobs.filter((j) => j.publishOnCareers && j.status === 'Open').length

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const req: JobRequisition = {
      id: `REQ-${406 + jobRequisitions.length}`,
      title: title.trim(),
      department,
      branch,
      hiringManagerId: currentUser.id,
      recruiterName: 'Siddharth Rao',
      openings: Math.max(1, Number(openings) || 1),
      priority: 'High',
      targetDaysToFill: 30,
      status: role === 'hr-admin' ? 'Open' : 'On Hold',
      openedAt: new Date().toISOString().slice(0, 10),
      budgetAnnualINR: Number(budgetAnnual) || 1500000,
      approvalStatus: role === 'hr-admin' ? 'Approved' : 'Pending Approval',
      publishOnCareers: role === 'hr-admin' ? publishOnCareers : false,
      workMode,
      experienceRange,
      employmentType: 'Full-Time',
      skillsRequired: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      descriptionSummary: summary.trim() || `Join our ${department} team at ${branch}.`,
      responsibilities: [],
    }
    upsertJobRequisition(req)
    setTitle('')
    setSkillsText('')
    setSummary('')
    setShowForm(false)
  }

  const copyLink = async (reqId: string) => {
    try {
      await navigator.clipboard.writeText(`https://careers.harchiq.com/jobs/${reqId}`)
      setCopiedId(reqId)
      setTimeout(() => setCopiedId(null), 1600)
    } catch {
      // ignore clipboard errors in restricted frames
    }
  }

  return (
    <div className="space-y-4 p-4">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { label: 'Open Roles', val: openRolesCount },
          { label: 'Total Openings', val: totalOpenings },
          { label: 'Pending Approval', val: pendingApprovals },
          { label: 'On Careers Page', val: publishedCount },
        ].map((k) => (
          <div key={k.label} className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5">
            <div className="text-[11px] text-[#6E6E6E]">{k.label}</div>
            <div className="mt-0.5 text-[20px] font-semibold tabular-nums text-[#0D0D0D]">
              {k.val}
            </div>
          </div>
        ))}
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-[#6E6E6E]">
          Showing {visibleJobs.length} requisitions {role === 'manager' ? `(${currentUser.department})` : ''}
        </span>
        {canCreate && (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#1554BE]"
          >
            {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {showForm ? 'Close Form' : 'Request / Create Job'}
          </button>
        )}
      </div>

      {/* Inline Create Job Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              required
              type="text"
              placeholder="Job title (e.g., Senior Frontend Engineer)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
            />
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value as DepartmentName)}
              className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <select
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
            >
              <option value="Jaipur HQ">Jaipur HQ</option>
              <option value="Bengaluru Hub">Bengaluru Hub</option>
              <option value="Remote">Remote</option>
            </select>
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value as WorkMode)}
              className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
            >
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
              <option value="Remote">Remote</option>
            </select>
            <input
              type="number"
              min={1}
              placeholder="Openings"
              value={openings}
              onChange={(e) => setOpenings(e.target.value)}
              className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
            />
            <input
              type="text"
              placeholder="Experience range (e.g., 2–5 years)"
              value={experienceRange}
              onChange={(e) => setExperienceRange(e.target.value)}
              className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
            />
            {canViewBudget && (
              <input
                type="number"
                placeholder="Annual budget (INR)"
                value={budgetAnnual}
                onChange={(e) => setBudgetAnnual(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
              />
            )}
            <input
              type="text"
              placeholder="Skills (comma-separated: React, TypeScript)"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Role summary / JD highlights..."
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            {canToggleCareers ? (
              <label className="inline-flex items-center gap-2 text-[12px] text-[#404040]">
                <input
                  type="checkbox"
                  checked={publishOnCareers}
                  onChange={(e) => setPublishOnCareers(e.target.checked)}
                  className="accent-[#0D0D0D]"
                />
                Publish on Careers Page
              </label>
            ) : <span />}
            <button
              type="submit"
              className="rounded-full bg-[#0D0D0D] px-4 py-2 text-[12px] font-medium text-white"
            >
              {role === 'hr-admin' ? 'Create Requisition' : 'Submit for Approval'}
            </button>
          </div>
        </form>
      )}

      {/* Jobs Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {visibleJobs.map((job) => {
          const inPipe = candidates.filter(
            (c) => c.requisitionId === job.id && !['Rejected', 'Declined', 'Hired'].includes(c.stage)
          ).length
          const age = daysSince(job.openedAt)
          const atRisk = age > job.targetDaysToFill && job.status === 'Open'

          return (
            <div key={job.id} className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[13.5px] font-semibold text-[#0D0D0D]">{job.title}</div>
                    <div className="mt-0.5 text-[11.5px] text-[#6E6E6E]">
                      {job.department} · {job.branch} · {job.workMode ?? 'Hybrid'}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      job.status === 'Open'
                        ? 'bg-[#F0FDF4] text-[#15803D]'
                        : job.status === 'On Hold'
                        ? 'bg-[#FFFBEB] text-[#B45309]'
                        : 'bg-[#F4F4F4] text-[#525252]'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>

                {job.descriptionSummary && (
                  <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-[#525252]">
                    {job.descriptionSummary}
                  </p>
                )}

                {job.skillsRequired && job.skillsRequired.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {job.skillsRequired.slice(0, 4).map((s) => (
                      <span key={s} className="rounded-md bg-[#F4F4F4] px-2 py-0.5 text-[10px] text-[#404040]">
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6E6E6E]">
                  <span><strong className="text-[#0D0D0D]">{job.openings}</strong> openings</span>
                  <span><strong className="text-[#0D0D0D]">{inPipe}</strong> active</span>
                  <span className={atRisk ? 'font-medium text-[#B45309]' : ''}>
                    {age}d / {job.targetDaysToFill}d target
                  </span>
                  {canViewBudget && (
                    <span className="tabular-nums">{formatINRCompact(job.budgetAnnualINR)}/yr</span>
                  )}
                  {job.approvalStatus === 'Pending Approval' && (
                    <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">
                      Pending Approval
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-[#F4F4F4] pt-3">
                <button
                  type="button"
                  onClick={() => onViewPipeline(job.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white"
                >
                  Pipeline →
                </button>
                <button
                  type="button"
                  onClick={() => void copyLink(job.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] text-[#525252] hover:bg-[#FAFAFA]"
                >
                  {copiedId === job.id ? <Check className="h-3 w-3 text-[#15803D]" /> : <Copy className="h-3 w-3" />}
                  {copiedId === job.id ? 'Copied' : 'Link'}
                </button>
                {canApprove && job.approvalStatus === 'Pending Approval' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateRequisitionStatus(job.id, {
                        approvalStatus: 'Approved',
                        status: 'Open',
                        approvedByRole: role,
                      })
                    }
                    className="rounded-full bg-[#1A63DB] px-2.5 py-1 text-[11px] font-medium text-white"
                  >
                    Approve Budget
                  </button>
                )}
                {canToggleCareers && job.status === 'Open' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateRequisitionStatus(job.id, { publishOnCareers: !job.publishOnCareers })
                    }
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] ${
                      job.publishOnCareers
                        ? 'border-[#DBEAFE] bg-[#EFF6FF] text-[#1A63DB]'
                        : 'border-[#E5E5E5] text-[#525252]'
                    }`}
                  >
                    <ExternalLink className="h-3 w-3" />
                    {job.publishOnCareers ? 'Published' : 'Publish'}
                  </button>
                )}
                {role === 'hr-admin' && job.status === 'Open' && (
                  <button
                    type="button"
                    onClick={() => updateRequisitionStatus(job.id, { status: 'On Hold' })}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] text-[#6E6E6E]"
                  >
                    <PauseCircle className="h-3 w-3" /> Pause
                  </button>
                )}
                {role === 'hr-admin' && job.publishOnCareers && (
                  <button
                    type="button"
                    onClick={() => onRunPrompt('Announcements')}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] text-[#6E6E6E]"
                    title="Share open role in Announcements"
                  >
                    <Megaphone className="h-3 w-3" /> Share
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
