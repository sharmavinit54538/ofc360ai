import { Download, Lock, ShieldAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { safeExportCsv } from '../../../lib/documentEngine'
import { computePoshAggregateSummary } from '../../../lib/governanceEngine'
import AccessRestrictedCard from '../AccessRestrictedCard'

export default function PoshIcTab() {
  const {
    role,
    isIcMember,
    icConfig,
    poshCases,
    submitPoshCase,
    updatePoshCase,
  } = useHarchiq()

  const [subView, setSubView] = useState<'overview' | 'report' | 'caseroom' | 'annual'>('overview')
  const [guidanceOnly, setGuidanceOnly] = useState(false)
  const [incidentDate, setIncidentDate] = useState('')
  const [location, setLocation] = useState('')
  const [desc, setDesc] = useState('')
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)

  const summary = computePoshAggregateSummary(poshCases, 2026)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!desc.trim()) return
    const targetDue = new Date()
    targetDue.setDate(targetDue.getDate() + icConfig.inquiryDaysTarget)
    const created = submitPoshCase({
      isAnonymousGuidanceOnly: guidanceOnly,
      complainantRef: guidanceOnly ? 'CONFIDENTIAL-GUIDANCE' : 'PROTECTED-PARTY',
      respondentRef: 'TO-BE-REVIEWED-BY-IC',
      incidentDate: incidentDate || new Date().toISOString().slice(0, 10),
      incidentLocation: location || 'Not specified',
      description: desc.trim(),
      requestedInterimSupport: [],
      conciliationRequested: false,
      status: 'Received',
      targetInquiryDueDate: targetDue.toISOString().slice(0, 10),
      nonRetaliationFlag: true,
    })
    setSubmittedRef(created.id)
    setDesc('')
    setLocation('')
  }

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[11.5px] text-[#B45309]">
        Workplace Safety &amp; POSH Act (2013) Workspace · Verify statutory timelines, committee composition &amp; annual District Officer filing requirements with qualified legal counsel.
      </div>

      <div className="no-scrollbar flex w-fit max-w-full overflow-x-auto rounded-full bg-[#F4F4F4] p-0.5">
        {(
          [
            { id: 'overview', label: 'Overview & IC' },
            { id: 'report', label: 'Report Safely' },
            { id: 'caseroom', label: 'IC Case Room 🔒' },
            { id: 'annual', label: 'Annual Summary' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubView(t.id)}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-medium ${
              subView === t.id ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subView === 'overview' && (
        <div className="space-y-3">
          <p className="text-[12.5px] leading-relaxed text-[#404040]">
            Every team member is entitled to a safe, respectful workplace free from harassment or retaliation. Complaints are handled exclusively by the designated Internal Committee (IC).
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {icConfig.members.map((m) => (
              <div key={m.id} className="rounded-xl border border-[#E5E5E5] bg-white p-3.5 text-[12px]">
                <div className="font-semibold text-[#0D0D0D]">{m.name}</div>
                <div className="text-[11px] font-medium text-[#1A63DB]">{m.icRole}</div>
                <div className="mt-1 text-[11px] text-[#6E6E6E]">{m.organizationNote}</div>
                <div className="mt-1 font-mono text-[10.5px] text-[#8E8E8E]">{m.email}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subView === 'report' && (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0D0D0D]">
            <ShieldAlert className="h-4 w-4 text-[#1A63DB]" />
            Confidential Workplace Safety Intake
          </div>
          {submittedRef && (
            <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
              Submission received safely. Reference ID: <strong className="font-mono">{submittedRef}</strong>. Only designated IC members can view this record.
            </div>
          )}
          <label className="flex items-center gap-2 text-[12px] text-[#404040]">
            <input type="checkbox" checked={guidanceOnly} onChange={(e) => setGuidanceOnly(e.target.checked)} className="accent-[#0D0D0D]" />
            Request Confidential Guidance Only
          </label>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input type="date" value={incidentDate} onChange={(e) => setIncidentDate(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
            <input type="text" placeholder="Location / channel (optional)" value={location} onChange={(e) => setLocation(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
          </div>
          <textarea required rows={3} placeholder="Share what happened in your own words..." value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
          <button type="submit" className="rounded-full bg-[#0D0D0D] px-4 py-2 text-[12px] font-medium text-white">Submit Confidentially to IC</button>
        </form>
      )}

      {subView === 'caseroom' && (
        !isIcMember ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5 text-[12px] text-[#525252]">
              <Lock className="h-4 w-4 shrink-0" />
              <span>Confidential POSH records are restricted strictly to designated Internal Committee (IC) members to protect party privacy and non-retaliation.</span>
            </div>
            <AccessRestrictedCard
              feature="IC Confidential Case Room (Toggle Demo IC Access Switch in header to test)"
              requiredRoles={['hr-admin']}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] text-[#B45309]">
              Preview environment stores sample cases in local browser state. Production deployments must isolate IC records inside an encrypted backend with strict server-side ACLs.
            </div>
            {poshCases.map((c) => (
              <div key={c.id} className="space-y-2 rounded-2xl border border-[#E5E5E5] bg-white p-4 text-[12px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#0D0D0D]">{c.id}</span>
                  <select
                    value={c.status}
                    onChange={(e) => updatePoshCase(c.id, { status: e.target.value as typeof c.status })}
                    className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11.5px]"
                  >
                    <option value="Received">Received</option>
                    <option value="IC Review">IC Review</option>
                    <option value="Interim Action">Interim Action</option>
                    <option value="Inquiry In Progress">Inquiry In Progress</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <p className="text-[#404040]">{c.description}</p>
                <div className="text-[11px] text-[#6E6E6E]">
                  Target inquiry due: {c.targetInquiryDueDate} · Non-retaliation safeguard active
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {subView === 'annual' && (
        role !== 'hr-admin' && role !== 'executive' && !isIcMember ? (
          <AccessRestrictedCard feature="Annual POSH Working Summary" requiredRoles={['hr-admin', 'executive']} />
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3"><div className="text-[11px] text-[#6E6E6E]">Received ({summary.year})</div><div className="text-[20px] font-semibold tabular-nums">{summary.received}</div></div>
              <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3"><div className="text-[11px] text-[#6E6E6E]">Disposed</div><div className="text-[20px] font-semibold tabular-nums">{summary.disposed}</div></div>
              <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3"><div className="text-[11px] text-[#6E6E6E]">Pending</div><div className="text-[20px] font-semibold tabular-nums">{summary.pending}</div></div>
              <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3"><div className="text-[11px] text-[#6E6E6E]">Pending &gt;90d</div><div className="text-[20px] font-semibold tabular-nums">{summary.pendingOver90}</div></div>
            </div>
            <button
              type="button"
              onClick={() =>
                safeExportCsv(
                  `ofc360-posh-annual-aggregate-${summary.year}.csv`,
                  ['Year', 'Received', 'Disposed', 'Pending', 'Pending >90 Days'],
                  [[summary.year, summary.received, summary.disposed, summary.pending, summary.pendingOver90]]
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] px-3.5 py-1.5 text-[11.5px] font-medium"
            >
              <Download className="h-3.5 w-3.5" /> Export Aggregate CSV (No Names)
            </button>
          </div>
        )
      )}
    </div>
  )
}
