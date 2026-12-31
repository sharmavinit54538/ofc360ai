import {
  AlertTriangle,
  Check,
  Copy,
  FilePlus2,
  Printer,
  RotateCcw,
  Save,
  Send,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import {
  generateRefNumber,
  MERGE_TAGS,
  resolveMergeTags,
} from '../../../lib/documentEngine'
import type {
  CompensationBreakupRow,
  DocumentCategory,
  DocumentTemplate,
  DocumentType,
  IssuedDocument,
} from '../../../types/hrms'
import LetterPaperPreview from './LetterPaperPreview'

interface LettersBuilderTabProps {
  preselectedDocType?: DocumentType
  preselectedEmployeeId?: string
  linkedRequestId?: string
  onRunPrompt: (prompt: string) => void
  onIssuedSuccess?: () => void
}

const CATEGORIES: ('All' | DocumentCategory)[] = [
  'All',
  'Onboarding',
  'Employment',
  'Compensation',
  'Exit',
  'Compliance',
  'General',
]

export default function LettersBuilderTab({
  preselectedDocType,
  preselectedEmployeeId,
  linkedRequestId,
  onRunPrompt,
  onIssuedSuccess,
}: LettersBuilderTabProps) {
  const {
    role,
    employees,
    assets,
    letterheadConfig,
    documentTemplates,
    saveIssuedDocument,
    saveDocumentTemplate,
    updateDocumentRequestStatus,
    getNextDocSequence,
    logSecurityEvent,
    getEmployeeById,
  } = useHarchiq()

  const canDirectIssue = role === 'hr-admin'
  const canSuggestTeam = role === 'manager'

  const [mode, setMode] = useState<'template' | 'custom'>('template')
  const [categoryFilter, setCategoryFilter] = useState<'All' | DocumentCategory>('All')
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    if (preselectedDocType) {
      const found = documentTemplates.find((t) => t.type === preselectedDocType)
      if (found) return found.id
    }
    return documentTemplates[0]?.id ?? 'tpl-offer-letter'
  })

  const [recipientMode, setRecipientMode] = useState<'employee' | 'candidate'>('employee')
  const [employeeId, setEmployeeId] = useState<string>(
    preselectedEmployeeId ?? employees[1]?.id ?? employees[0]?.id ?? ''
  )
  const [candidateName, setCandidateName] = useState('')
  const [candidateEmail, setCandidateEmail] = useState('')
  const [candidateRole, setCandidateRole] = useState('')
  const [candidateDept, setCandidateDept] = useState('Engineering')
  const [candidateJoinDate, setCandidateJoinDate] = useState('2027-01-15')
  const [candidateCtc, setCandidateCtc] = useState('1200000')

  const activeTemplate = useMemo(
    () => documentTemplates.find((t) => t.id === selectedTemplateId) ?? documentTemplates[0],
    [documentTemplates, selectedTemplateId]
  )

  const [subjectLine, setSubjectLine] = useState(activeTemplate?.subjectLine ?? '')
  const [bodyDraft, setBodyDraft] = useState(activeTemplate?.bodyTemplate ?? '')
  const [includeComp, setIncludeComp] = useState(activeTemplate?.includeCompensationTable ?? false)
  const [includeSig, setIncludeSig] = useState(activeTemplate?.includeSignatureBlock ?? true)
  const [includeSeal, setIncludeSeal] = useState(activeTemplate?.includeSeal ?? true)
  const [showDraftWatermark, setShowDraftWatermark] = useState(false)
  const [previewZoom, setPreviewZoom] = useState<'fit' | 'zoom'>('fit')
  const [copied, setCopied] = useState(false)
  const [savedNotice, setSavedNotice] = useState<string | null>(null)

  // Special dynamic merge variables
  const [effectiveDate, setEffectiveDate] = useState('2027-01-01')
  const [probationMonths, setProbationMonths] = useState('6')
  const [noticeDays, setNoticeDays] = useState('60')
  const [lastWorkingDay, setLastWorkingDay] = useState('2027-01-31')
  const [nocPurpose, setNocPurpose] = useState('Personal verification / KYC')
  const [warningReason, setWarningReason] = useState('Repeated policy non-compliance')
  const [certificatePeriod, setCertificatePeriod] = useState('June 2026 – December 2026')

  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    if (preselectedDocType) {
      const found = documentTemplates.find((t) => t.type === preselectedDocType)
      if (found) {
        setMode('template')
        setSelectedTemplateId(found.id)
        setSubjectLine(found.subjectLine)
        setBodyDraft(found.bodyTemplate)
        setIncludeComp(found.includeCompensationTable)
        setIncludeSig(found.includeSignatureBlock)
        setIncludeSeal(found.includeSeal)
      }
    }
  }, [preselectedDocType, documentTemplates])

  useEffect(() => {
    if (preselectedEmployeeId) {
      setRecipientMode('employee')
      setEmployeeId(preselectedEmployeeId)
    }
  }, [preselectedEmployeeId])

  const filteredTemplates = useMemo(() => {
    const allowed = documentTemplates.filter((t) => {
      if (canSuggestTeam && (t.category === 'Compensation' || t.type === 'Warning / Show-Cause')) {
        return false
      }
      if (categoryFilter === 'All') return true
      return t.category === categoryFilter
    })
    return allowed
  }, [documentTemplates, categoryFilter, canSuggestTeam])

  const handleSelectTemplate = (tpl: DocumentTemplate) => {
    setMode('template')
    setSelectedTemplateId(tpl.id)
    setSubjectLine(tpl.subjectLine)
    setBodyDraft(tpl.bodyTemplate)
    setIncludeComp(tpl.includeCompensationTable)
    setIncludeSig(tpl.includeSignatureBlock)
    setIncludeSeal(tpl.includeSeal)
  }

  const handleStartCustom = () => {
    setMode('custom')
    setSubjectLine('Official Communication — {{full_name}}')
    setBodyDraft(
      `Dear {{full_name}},\n\nWrite your custom message here. Click any merge tag chip above to insert live employee or company details.\n\nWarm regards,\n{{signatory_name}}`
    )
    setIncludeComp(false)
    setIncludeSig(true)
    setIncludeSeal(true)
  }

  const selectedEmp = recipientMode === 'employee' ? getEmployeeById(employeeId) : undefined
  const managerName = selectedEmp?.managerId
    ? getEmployeeById(selectedEmp.managerId)?.name ?? 'Reporting Manager'
    : 'Leadership Team'

  const pendingExitAssets = useMemo(() => {
    if (!selectedEmp) return []
    const isExitDoc =
      activeTemplate?.type === 'Relieving Letter' || activeTemplate?.type === 'Experience Certificate'
    if (!isExitDoc) return []
    return assets.filter(
      (a) => a.assignedToEmployeeId === selectedEmp.id && a.status === 'Assigned'
    )
  }, [selectedEmp, activeTemplate?.type, assets])

  const nextRef = useMemo(
    () => generateRefNumber(letterheadConfig.refPrefix, getNextDocSequence()),
    [letterheadConfig.refPrefix, getNextDocSequence]
  )

  const annualCtc =
    recipientMode === 'employee'
      ? selectedEmp?.annualCtc ?? 0
      : Number(candidateCtc) || 0

  const mergeCtx = useMemo(
    () => ({
      fullName: recipientMode === 'employee' ? selectedEmp?.name : candidateName || 'Candidate Name',
      employeeId: recipientMode === 'employee' ? selectedEmp?.id : 'PRE-JOIN',
      designation:
        recipientMode === 'employee' ? selectedEmp?.designation : candidateRole || 'Proposed Role',
      department:
        recipientMode === 'employee' ? selectedEmp?.department : candidateDept,
      branch: recipientMode === 'employee' ? selectedEmp?.location : letterheadConfig.addressLine,
      managerName,
      joiningDate:
        recipientMode === 'employee' ? selectedEmp?.joiningDate : candidateJoinDate,
      ctcAnnual: annualCtc,
      refNumber: nextRef,
      brand: letterheadConfig,
      extras: {
        effective_date: effectiveDate,
        probation_months: probationMonths,
        notice_days: noticeDays,
        last_working_day: lastWorkingDay,
        noc_purpose: nocPurpose,
        warning_reason: warningReason,
        certificate_period: certificatePeriod,
      },
    }),
    [
      recipientMode,
      selectedEmp,
      candidateName,
      candidateRole,
      candidateDept,
      candidateJoinDate,
      annualCtc,
      managerName,
      nextRef,
      letterheadConfig,
      effectiveDate,
      probationMonths,
      noticeDays,
      lastWorkingDay,
      nocPurpose,
      warningReason,
      certificatePeriod,
    ]
  )

  const resolvedSubject = useMemo(
    () => resolveMergeTags(subjectLine, mergeCtx),
    [subjectLine, mergeCtx]
  )
  const resolvedBody = useMemo(() => resolveMergeTags(bodyDraft, mergeCtx), [bodyDraft, mergeCtx])
  const unresolvedCount = Array.from(
    new Set([...resolvedSubject.unresolvedTags, ...resolvedBody.unresolvedTags])
  ).length

  const compRows: CompensationBreakupRow[] = useMemo(() => {
    if (!includeComp || annualCtc <= 0) return []
    const basicA = Math.round(annualCtc * 0.5)
    const hraA = Math.round(annualCtc * 0.2)
    const specA = Math.max(0, annualCtc - basicA - hraA)
    return [
      { label: 'Basic Salary', monthlyINR: Math.round(basicA / 12), annualINR: basicA },
      { label: 'House Rent Allowance (HRA)', monthlyINR: Math.round(hraA / 12), annualINR: hraA },
      { label: 'Special Allowance', monthlyINR: Math.round(specA / 12), annualINR: specA },
    ]
  }, [includeComp, annualCtc])

  const insertAtCursor = (snippet: string) => {
    const el = textareaRef.current
    if (!el) {
      setBodyDraft((prev) => `${prev}${snippet}`)
      return
    }
    const start = el.selectionStart ?? bodyDraft.length
    const end = el.selectionEnd ?? bodyDraft.length
    const next = `${bodyDraft.slice(0, start)}${snippet}${bodyDraft.slice(end)}`
    setBodyDraft(next)
    setTimeout(() => {
      el.focus()
      el.setSelectionRange(start + snippet.length, start + snippet.length)
    }, 0)
  }

  const showToast = (msg: string) => {
    setSavedNotice(msg)
    setTimeout(() => setSavedNotice(null), 2800)
  }

  const handleSaveDoc = (status: IssuedDocument['status']) => {
    const today = new Date().toISOString().slice(0, 10)
    const docId = `DOC-2026-${String(getNextDocSequence()).padStart(4, '0')}`
    const docType: DocumentType = mode === 'custom' ? 'Custom' : activeTemplate?.type ?? 'Custom'
    const recipientNameFinal =
      recipientMode === 'employee'
        ? selectedEmp?.name ?? 'Employee'
        : candidateName.trim() || 'Pre-Join Candidate'

    const record: IssuedDocument = {
      id: docId,
      refNumber: nextRef,
      templateId: mode === 'custom' ? 'custom' : activeTemplate?.id ?? 'custom',
      documentType: docType,
      employeeId: recipientMode === 'employee' ? employeeId : 'CANDIDATE',
      recipientName: recipientNameFinal,
      recipientEmail:
        recipientMode === 'employee' ? selectedEmp?.email : candidateEmail || undefined,
      recipientDesignation:
        recipientMode === 'employee' ? selectedEmp?.designation : candidateRole || undefined,
      recipientDepartment:
        recipientMode === 'employee' ? selectedEmp?.department : candidateDept,
      title: `${docType} — ${recipientNameFinal}`,
      subjectLine: resolvedSubject.text,
      resolvedBody: resolvedBody.text,
      compensationSnapshot: compRows.length > 0 ? compRows : undefined,
      includeSignatureBlock: includeSig,
      includeSeal,
      showDraftWatermark,
      status,
      effectiveDate,
      issuedDate: status === 'Issued' ? today : undefined,
      createdByRole: role,
      approvedByRole: status === 'Issued' ? role : undefined,
      confidential: activeTemplate?.defaultConfidential ?? false,
      version: 1,
      createdAt: today,
    }

    saveIssuedDocument(record)
    if (linkedRequestId && status === 'Issued') {
      updateDocumentRequestStatus(linkedRequestId, 'Issued', `Fulfilled via ${record.refNumber}`, record.id)
    }
    showToast(
      status === 'Issued'
        ? `Issued ${record.refNumber} and locked snapshot.`
        : `Saved as ${status} (${record.refNumber}).`
    )
    if (status === 'Issued' && onIssuedSuccess) onIssuedSuccess()
  }

  const handleSaveAsTemplate = () => {
    const id = `tpl-custom-${Date.now()}`
    const name = `${mode === 'custom' ? 'Custom Letter' : activeTemplate?.name} (Copy)`
    saveDocumentTemplate({
      id,
      name,
      type: 'Custom',
      category: 'General',
      subjectLine,
      bodyTemplate: bodyDraft,
      includeCompensationTable: includeComp,
      includeSignatureBlock: includeSig,
      includeSeal,
      defaultConfidential: false,
      isBuiltIn: false,
      updatedAt: new Date().toISOString().slice(0, 10),
    })
    showToast('Saved as a reusable custom template.')
  }

  const handleCopyPlainText = async () => {
    const full = `${resolvedSubject.text}\nRef: ${nextRef}\n\n${resolvedBody.text}`
    try {
      await navigator.clipboard.writeText(full)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      showToast('Clipboard unavailable in this context.')
    }
  }

  const handlePrint = () => {
    logSecurityEvent('Document Printed', `${nextRef} sent to Print / Save PDF.`)
    document.body.classList.add('printing-letter')
    window.print()
    setTimeout(() => document.body.classList.remove('printing-letter'), 600)
  }

  return (
    <div className="grid grid-cols-1 gap-5 p-4 xl:grid-cols-12">
      {/* Left Controls Panel */}
      <div className="space-y-4 xl:col-span-5">
        {/* Mode Switch */}
        <div className="flex items-center gap-1.5 rounded-xl bg-[#F4F4F4] p-1">
          <button
            type="button"
            onClick={() => setMode('template')}
            className={`flex-1 rounded-lg px-3 py-2 text-[12px] font-medium transition-colors ${
              mode === 'template' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E] hover:text-[#0D0D0D]'
            }`}
          >
            Use Template
          </button>
          <button
            type="button"
            onClick={handleStartCustom}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium transition-colors ${
              mode === 'custom' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E] hover:text-[#0D0D0D]'
            }`}
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Custom Blank Letter
          </button>
        </div>

        {/* Category Chips + Template Selector */}
        {mode === 'template' && (
          <div className="space-y-2">
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    categoryFilter === cat
                      ? 'border-[#0D0D0D] bg-[#0D0D0D] text-white'
                      : 'border-[#E5E5E5] bg-white text-[#525252] hover:bg-[#FAFAFA]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedTemplateId}
                onChange={(e) => {
                  const found = documentTemplates.find((t) => t.id === e.target.value)
                  if (found) handleSelectTemplate(found)
                }}
                className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[13px] text-[#0D0D0D] focus:border-[#0D0D0D] focus:outline-none"
              >
                {filteredTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.category})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onRunPrompt('Open payslips')}
                className="shrink-0 rounded-xl border border-[#E5E5E5] px-2.5 py-2 text-[11px] font-medium text-[#525252] hover:bg-[#FAFAFA]"
                title="Jump to Payslips inside Payroll Suite"
              >
                Payslips →
              </button>
            </div>
          </div>
        )}

        {/* Recipient Mode */}
        <div className="space-y-2.5 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#525252]">Recipient</span>
            <div className="flex rounded-full bg-white p-0.5 ring-1 ring-[#E5E5E5]">
              <button
                type="button"
                onClick={() => setRecipientMode('employee')}
                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                  recipientMode === 'employee' ? 'bg-[#0D0D0D] text-white' : 'text-[#6E6E6E]'
                }`}
              >
                Employee
              </button>
              <button
                type="button"
                onClick={() => setRecipientMode('candidate')}
                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                  recipientMode === 'candidate' ? 'bg-[#0D0D0D] text-white' : 'text-[#6E6E6E]'
                }`}
              >
                Pre-Join Candidate
              </button>
            </div>
          </div>

          {recipientMode === 'employee' ? (
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12.5px] text-[#0D0D0D]"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} — {e.designation} ({e.id})
                </option>
              ))}
            </select>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Candidate full name"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
              />
              <input
                type="email"
                placeholder="Email"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
              />
              <input
                type="text"
                placeholder="Proposed role"
                value={candidateRole}
                onChange={(e) => setCandidateRole(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
              />
              <input
                type="text"
                placeholder="Department"
                value={candidateDept}
                onChange={(e) => setCandidateDept(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
              />
              <input
                type="date"
                value={candidateJoinDate}
                onChange={(e) => setCandidateJoinDate(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
              />
              <input
                type="number"
                placeholder="Annual CTC (INR)"
                value={candidateCtc}
                onChange={(e) => setCandidateCtc(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
              />
            </div>
          )}

          {pendingExitAssets.length > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-2 text-[11px] text-[#B45309]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                {selectedEmp?.name} still holds {pendingExitAssets.length} unreturned asset(s) (
                {pendingExitAssets.map((a) => a.id).join(', ')}). Clear assets before final relieving issue.
              </span>
            </div>
          )}
        </div>

        {/* Dynamic Clause Fields */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="text-[11px] text-[#6E6E6E]">
            Effective / Issue Date
            <input
              type="date"
              value={effectiveDate}
              onChange={(e) => setEffectiveDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D]"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Last Working Day
            <input
              type="date"
              value={lastWorkingDay}
              onChange={(e) => setLastWorkingDay(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D]"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Probation (months)
            <input
              type="text"
              value={probationMonths}
              onChange={(e) => setProbationMonths(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D]"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E]">
            Notice Period (days)
            <input
              type="text"
              value={noticeDays}
              onChange={(e) => setNoticeDays(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D]"
            />
          </label>
          <label className="text-[11px] text-[#6E6E6E] sm:col-span-2">
            Purpose / Period / Reason
            <input
              type="text"
              value={activeTemplate?.type === 'Warning / Show-Cause' ? warningReason : activeTemplate?.category === 'Onboarding' ? certificatePeriod : nocPurpose}
              onChange={(e) => {
                if (activeTemplate?.type === 'Warning / Show-Cause') setWarningReason(e.target.value)
                else if (activeTemplate?.category === 'Onboarding') setCertificatePeriod(e.target.value)
                else setNocPurpose(e.target.value)
              }}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] text-[#0D0D0D]"
            />
          </label>
        </div>

        {/* Subject */}
        <label className="block text-[11px] text-[#6E6E6E]">
          Subject Line
          <input
            type="text"
            value={subjectLine}
            onChange={(e) => setSubjectLine(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px] text-[#0D0D0D]"
          />
        </label>

        {/* Merge-Tag Chips */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#525252]">Insert Merge Tags</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => insertAtCursor('\n## Section Heading\n')}
                className="rounded border border-[#E5E5E5] px-1.5 py-0.5 text-[10px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
              >
                Heading
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('\n- Bullet point')}
                className="rounded border border-[#E5E5E5] px-1.5 py-0.5 text-[10px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
              >
                Bullet
              </button>
              <button
                type="button"
                onClick={() => insertAtCursor('**Label:** ')}
                className="rounded border border-[#E5E5E5] px-1.5 py-0.5 text-[10px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
              >
                Bold
              </button>
              {mode === 'template' && activeTemplate && (
                <button
                  type="button"
                  onClick={() => handleSelectTemplate(activeTemplate)}
                  className="inline-flex items-center gap-0.5 rounded border border-[#E5E5E5] px-1.5 py-0.5 text-[10px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
                  title="Reset to template"
                >
                  <RotateCcw className="h-2.5 w-2.5" />
                </button>
              )}
            </div>
          </div>
          <div className="no-scrollbar flex max-h-20 flex-wrap gap-1 overflow-y-auto">
            {MERGE_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => insertAtCursor(tag)}
                className="rounded-md border border-[#E5E5E5] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] text-[#404040] hover:border-[#0D0D0D] hover:bg-white"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Body Editor */}
        <textarea
          ref={textareaRef}
          rows={8}
          value={bodyDraft}
          onChange={(e) => setBodyDraft(e.target.value)}
          className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2.5 text-base sm:text-[12.5px] leading-relaxed text-[#0D0D0D] focus:border-[#0D0D0D] focus:outline-none"
        />

        {/* Toggles */}
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11.5px] text-[#404040]">
          {!canSuggestTeam && (
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={includeComp}
                onChange={(e) => setIncludeComp(e.target.checked)}
                className="accent-[#0D0D0D]"
              />
              Salary Breakup Table
            </label>
          )}
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={includeSig}
              onChange={(e) => setIncludeSig(e.target.checked)}
              className="accent-[#0D0D0D]"
            />
            Signature Block
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={includeSeal}
              onChange={(e) => setIncludeSeal(e.target.checked)}
              className="accent-[#0D0D0D]"
            />
            Company Seal
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              checked={showDraftWatermark}
              onChange={(e) => setShowDraftWatermark(e.target.checked)}
              className="accent-[#0D0D0D]"
            />
            DRAFT Watermark
          </label>
        </div>

        {savedNotice && (
          <div className="rounded-lg border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
            {savedNotice}
          </div>
        )}

        {/* Action Bar */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleSaveDoc('Draft')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-2 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={() => handleSaveDoc('Pending Approval')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-2 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
          >
            <Send className="h-3.5 w-3.5" />
            Submit Approval
          </button>
          {canDirectIssue && (
            <button
              type="button"
              onClick={() => handleSaveDoc('Issued')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#1554BE]"
            >
              <Check className="h-3.5 w-3.5" />
              Issue Document
            </button>
          )}
          {canDirectIssue && (
            <button
              type="button"
              onClick={handleSaveAsTemplate}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-2 text-[12px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
            >
              Save Template
            </button>
          )}
        </div>
      </div>

      {/* Right Live Paper Preview */}
      <div className="space-y-3 xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3 py-2">
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="font-medium text-[#0D0D0D]">Live {letterheadConfig.paperSize} Preview</span>
            {unresolvedCount > 0 && (
              <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10.5px] font-medium text-[#B45309] ring-1 ring-[#FDE68A]">
                {unresolvedCount} unfilled tag{unresolvedCount > 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPreviewZoom((z) => (z === 'fit' ? 'zoom' : 'fit'))}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
            >
              {previewZoom === 'fit' ? <ZoomIn className="h-3 w-3" /> : <ZoomOut className="h-3 w-3" />}
              {previewZoom === 'fit' ? 'Zoom' : 'Fit Width'}
            </button>
            <button
              type="button"
              onClick={() => void handleCopyPlainText()}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
            >
              {copied ? <Check className="h-3 w-3 text-[#15803D]" /> : <Copy className="h-3 w-3" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#262626]"
            >
              <Printer className="h-3 w-3" />
              Print / PDF
            </button>
          </div>
        </div>

        <div className={`overflow-x-auto rounded-xl bg-[#F4F4F4] p-3 sm:p-5 ${previewZoom === 'zoom' ? '' : ''}`}>
          <div className={previewZoom === 'zoom' ? 'min-w-[680px]' : 'mx-auto max-w-[620px]'}>
            <LetterPaperPreview
              brand={letterheadConfig}
              refNumber={nextRef}
              dateIso={effectiveDate}
              recipientName={
                recipientMode === 'employee'
                  ? selectedEmp?.name ?? 'Employee'
                  : candidateName || 'Pre-Join Candidate'
              }
              recipientLine={
                recipientMode === 'employee'
                  ? `${selectedEmp?.designation ?? ''} · ${selectedEmp?.department ?? ''} (${selectedEmp?.id ?? ''})`
                  : `${candidateRole || 'Proposed Role'} · ${candidateDept}`
              }
              subjectLine={resolvedSubject.text}
              bodyText={resolvedBody.text}
              compensationRows={compRows.length > 0 ? compRows : undefined}
              includeSignatureBlock={includeSig}
              includeSeal={includeSeal}
              status={showDraftWatermark ? 'Draft' : 'Issued'}
              showDraftWatermark={showDraftWatermark}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
