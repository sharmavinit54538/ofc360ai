import { Check, Copy, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { generateTrackingCode } from '../../../lib/governanceEngine'
import type { ConflictOfInterestRecord, GrievanceTicket } from '../../../types/hrms'

export default function GrievanceEthicsTab() {
  const {
    role,
    currentUser,
    grievanceTickets,
    coiRecords,
    submitGrievance,
    updateGrievance,
    submitCoiRecord,
  } = useHarchiq()

  const [subView, setSubView] = useState<'submit' | 'queue' | 'coi'>('submit')
  const [isAnonymous, setIsAnonymous] = useState(true)
  const [category, setCategory] = useState<GrievanceTicket['category']>('Workplace Conflict')
  const [severity, setSeverity] = useState<GrievanceTicket['severity']>('Medium')
  const [subject, setSubject] = useState('')
  const [desc, setDesc] = useState('')
  const [issuedCode, setIssuedCode] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  // Anonymous tracker
  const [trackInput, setTrackInput] = useState('')
  const [replyText, setReplyText] = useState('')

  // CoI form
  const [coiType, setCoiType] = useState<ConflictOfInterestRecord['disclosureType']>('None to Declare')
  const [coiDesc, setCoiDesc] = useState('')

  const trackedTicket = grievanceTickets.find(
    (t) => t.trackingCode.toUpperCase() === trackInput.trim().toUpperCase()
  )

  const handleSubmitTicket = (e: FormEvent) => {
    e.preventDefault()
    if (!subject.trim() || !desc.trim()) return
    const today = new Date().toISOString().slice(0, 10)
    const sla = new Date()
    sla.setDate(sla.getDate() + 10)
    const code = generateTrackingCode()
    submitGrievance({
      id: `GRV-${403 + grievanceTickets.length}`,
      trackingCode: code,
      isAnonymous,
      employeeId: isAnonymous ? undefined : currentUser.id,
      category,
      severity,
      subject: subject.trim(),
      description: desc.trim(),
      status: 'Submitted',
      slaDueDate: sla.toISOString().slice(0, 10),
      messages: [],
      createdAt: today,
      updatedAt: today,
    })
    setIssuedCode(code)
    setSubject('')
    setDesc('')
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex w-fit rounded-full bg-[#F4F4F4] p-0.5">
        <button type="button" onClick={() => setSubView('submit')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'submit' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Submit / Track
        </button>
        {role === 'hr-admin' && (
          <button type="button" onClick={() => setSubView('queue')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'queue' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
            Ethics Queue ({grievanceTickets.length})
          </button>
        )}
        <button type="button" onClick={() => setSubView('coi')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'coi' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
          Conflict of Interest
        </button>
      </div>

      {subView === 'submit' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <form onSubmit={handleSubmitTicket} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[13px] font-semibold text-[#0D0D0D]">Raise Concern</h4>
              <label className="inline-flex items-center gap-1.5 text-[11.5px] text-[#404040]">
                <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="accent-[#0D0D0D]" />
                Anonymous Report
              </label>
            </div>
            {issuedCode && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
                <span>Secret Code: <strong className="font-mono">{issuedCode}</strong></span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(issuedCode)
                      setCopied(true)
                      setTimeout(() => setCopied(false), 1600)
                    } catch {
                      // ignore
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-medium ring-1 ring-[#DCFCE7]"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <select value={category} onChange={(e) => setCategory(e.target.value as GrievanceTicket['category'])} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
                {(['Workplace Conflict', 'Fairness / Bias', 'Payroll / Expense Concern', 'Safety Issue', 'Ethics / Fraud', 'Manager Concern', 'Other'] as const).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select value={severity} onChange={(e) => setSeverity(e.target.value as GrievanceTicket['severity'])} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
                <option value="Low">Low Severity</option>
                <option value="Medium">Medium Severity</option>
                <option value="High">High Severity</option>
              </select>
            </div>
            <input required placeholder="Short subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
            <textarea required rows={3} placeholder="Describe the issue..." value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
            <button type="submit" className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12px] font-medium text-white">Submit Report</button>
          </form>

          {/* Track by Secret Code */}
          <div className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <h4 className="text-[13px] font-semibold text-[#0D0D0D]">Track Anonymous / Named Report</h4>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8E8E]" />
              <input
                type="text"
                placeholder="Try DEMO-TRACK or ETH-..."
                value={trackInput}
                onChange={(e) => setTrackInput(e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] py-2 pr-3 pl-8 font-mono text-base sm:text-[12px]"
              />
            </div>
            {trackedTicket ? (
              <div className="space-y-2 rounded-xl bg-[#FAFAFA] p-3 text-[12px]">
                <div className="flex justify-between font-semibold text-[#0D0D0D]">
                  <span>{trackedTicket.subject}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] ring-1 ring-[#E5E5E5]">{trackedTicket.status}</span>
                </div>
                <p className="text-[#525252]">{trackedTicket.description}</p>
                {trackedTicket.messages.map((m) => (
                  <div key={m.id} className="rounded-lg bg-white p-2 text-[11px] ring-1 ring-[#EDEDED]">
                    <strong>{m.sender}:</strong> {m.text}
                  </div>
                ))}
                <div className="flex gap-1.5 pt-1">
                  <input
                    placeholder="Add anonymous follow-up..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="flex-1 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-base sm:text-[11.5px]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!replyText.trim()) return
                      updateGrievance(trackedTicket.id, {
                        messages: [
                          ...trackedTicket.messages,
                          { id: `GM-${Date.now()}`, sender: 'Reporter', text: replyText.trim(), timestamp: new Date().toISOString().slice(0, 10) },
                        ],
                      })
                      setReplyText('')
                    }}
                    className="rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white"
                  >
                    Send
                  </button>
                </div>
              </div>
            ) : (
              trackInput.trim() && <div className="text-[12px] text-[#DC2626]">No ticket found for that tracking code.</div>
            )}
          </div>
        </div>
      )}

      {subView === 'queue' && role === 'hr-admin' && (
        <div className="space-y-2.5">
          {grievanceTickets.map((t) => (
            <div key={t.id} className="space-y-2 rounded-2xl border border-[#E5E5E5] bg-white p-4 text-[12px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong className="text-[#0D0D0D]">{t.subject}</strong>
                  <span className="ml-2 text-[11px] text-[#6E6E6E]">({t.isAnonymous ? 'Anonymous' : t.employeeId} · {t.category})</span>
                </div>
                <select
                  value={t.status}
                  onChange={(e) => updateGrievance(t.id, { status: e.target.value as GrievanceTicket['status'] })}
                  className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px]"
                >
                  <option value="Submitted">Submitted</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Awaiting Info">Awaiting Info</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <p className="text-[#525252]">{t.description}</p>
            </div>
          ))}
        </div>
      )}

      {subView === 'coi' && (
        <div className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submitCoiRecord({
                employeeId: currentUser.id,
                disclosureType: coiType,
                description: coiDesc.trim() || 'Annual declaration submitted.',
                year: 2026,
                status: coiType === 'None to Declare' ? 'Cleared' : 'Declared',
              })
              setCoiDesc('')
            }}
            className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4"
          >
            <div className="text-[13px] font-semibold text-[#0D0D0D]">Annual Conflict of Interest Disclosure (2026)</div>
            <select value={coiType} onChange={(e) => setCoiType(e.target.value as typeof coiType)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]">
              <option value="None to Declare">None to Declare</option>
              <option value="Outside Work / Advisory">Outside Work / Advisory</option>
              <option value="Vendor / Relative Relationship">Vendor / Relative Relationship</option>
              <option value="Gift / Hospitality">Gift / Hospitality</option>
              <option value="Other">Other</option>
            </select>
            <input placeholder="Details (if any)..." value={coiDesc} onChange={(e) => setCoiDesc(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]" />
            <button type="submit" className="rounded-full bg-[#0D0D0D] px-4 py-1.5 text-[12px] font-medium text-white">Submit Declaration</button>
          </form>

          <div className="space-y-2">
            {coiRecords
              .filter((r) => role === 'hr-admin' || r.employeeId === currentUser.id)
              .map((r) => (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-[12px]">
                  <div><strong>{r.disclosureType}</strong> · {r.description}</div>
                  <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[10.5px]">{r.status}</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  )
}
