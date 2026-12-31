import {
  CheckCircle2,
  MessageSquarePlus,
  Send,
  ShieldAlert,
  Sparkles,
  Star,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import {
  computeSlaStatus,
  isSensitiveGovernanceQuery,
  matchFaqSuggestions,
} from '../../../lib/helpdeskEngine'
import type { HelpdeskCategory, HelpdeskPriority } from '../../../types/hrms'

const CATEGORIES: HelpdeskCategory[] = [
  'IT & Hardware',
  'Access & SSO',
  'HR & Policy',
  'Payroll & Tax',
  'Attendance & Leave',
  'Workplace / Admin',
]

const PRIORITIES: HelpdeskPriority[] = ['Low', 'Medium', 'High', 'Urgent']

const STATUS_BADGE: Record<string, string> = {
  Open: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]',
  'In Progress': 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
  'Awaiting Requester': 'border-[#E5E5E5] bg-[#F9F9F8] text-[#404040]',
  Resolved: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
  Closed: 'border-[#E5E5E5] bg-[#F4F4F4] text-[#6E6E6E]',
}

interface MyTicketsTabProps {
  onRunPrompt?: (prompt: string) => void
}

export default function MyTicketsTab({ onRunPrompt }: MyTicketsTabProps) {
  const {
    currentUser,
    role,
    helpdeskTickets,
    helpdeskKbArticles,
    helpdeskSlaPolicies,
    createHelpdeskTicket,
    addHelpdeskComment,
    submitHelpdeskCsat,
  } = useHarchiq()

  const [subject, setSubject] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<HelpdeskCategory>('IT & Hardware')
  const [priority, setPriority] = useState<HelpdeskPriority>('Medium')
  const [linkedAssetId, setLinkedAssetId] = useState('')
  const [linkedPayslipPeriod, setLinkedPayslipPeriod] = useState('')
  const [attachmentLabel, setAttachmentLabel] = useState('')
  const [deflectedMsg, setDeflectedMsg] = useState<string | null>(null)
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [csatScore, setCsatScore] = useState(5)
  const [csatNote, setCsatNote] = useState('')
  const [createdBanner, setCreatedBanner] = useState<string | null>(null)

  const faqMatches = useMemo(
    () => matchFaqSuggestions(subject, helpdeskKbArticles, 2),
    [subject, helpdeskKbArticles]
  )

  const showGovernanceRedirect = isSensitiveGovernanceQuery(`${subject} ${description}`)

  const myTickets = useMemo(() => {
    const uid = currentUser?.id
    if (role === 'hr-admin' || role === 'executive') {
      return helpdeskTickets
    }
    return helpdeskTickets.filter(
      (t) => t.requesterId === uid || t.requesterName === currentUser?.name
    )
  }, [helpdeskTickets, currentUser, role])

  const selectedTicket =
    myTickets.find((t) => t.id === selectedTicketId) ?? myTickets[0] ?? null

  const handleCreate = () => {
    if (!subject.trim() || !description.trim()) return
    const created = createHelpdeskTicket({
      subject: subject.trim(),
      description: description.trim(),
      category,
      priority,
      requesterId: currentUser?.id ?? 'EMP-SELF',
      requesterName: currentUser?.name ?? 'Current User',
      requesterDept: currentUser?.department ?? 'Engineering',
      linkedAssetId: linkedAssetId.trim() || undefined,
      linkedPayslipPeriod: linkedPayslipPeriod.trim() || undefined,
      attachmentLabel: attachmentLabel.trim() || undefined,
    })
    setSubject('')
    setDescription('')
    setLinkedAssetId('')
    setLinkedPayslipPeriod('')
    setAttachmentLabel('')
    setSelectedTicketId(created.id)
    setCreatedBanner(`Ticket ${created.id} submitted successfully.`)
    setTimeout(() => setCreatedBanner(null), 3500)
  }

  const handleSendReply = () => {
    if (!selectedTicket || !replyText.trim()) return
    addHelpdeskComment(selectedTicket.id, replyText.trim(), false)
    setReplyText('')
  }

  const nowMs = Date.now()

  return (
    <div className="space-y-5">
      {/* Create Ticket Card */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
        <div className="mb-3 flex items-center gap-2">
          <MessageSquarePlus className="h-4 w-4 text-[#1A63DB]" />
          <h4 className="text-[13.5px] font-semibold text-[#0D0D0D]">Raise a Support Ticket</h4>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as HelpdeskCategory)}
            className="min-h-[44px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] sm:text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as HelpdeskPriority)}
            className="min-h-[44px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] sm:text-sm"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                Priority: {p}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-2.5 space-y-2.5">
          <input
            type="text"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value)
              setDeflectedMsg(null)
            }}
            placeholder="Subject (e.g., laptop battery issue, download payslip, wifi)"
            className="min-h-[44px] w-full rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] placeholder:text-[#9CA3AF] sm:text-sm"
          />

          {/* Sensitive Governance Redirect Banner */}
          {showGovernanceRedirect && (
            <div className="flex flex-col justify-between gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[12px] text-[#92400E] sm:flex-row sm:items-center">
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                <span>
                  For confidential POSH, harassment, or whistleblower matters, please use the
                  restricted <strong>Governance</strong> desk instead of a general ticket.
                </span>
              </div>
              {onRunPrompt && (
                <button
                  type="button"
                  onClick={() => onRunPrompt('POSH & IC')}
                  className="min-h-[36px] shrink-0 rounded-full border border-[#B45309] bg-white px-3 text-[11.5px] font-medium text-[#B45309]"
                >
                  Open POSH & IC →
                </button>
              )}
            </div>
          )}

          {/* Live FAQ Deflection */}
          {faqMatches.length > 0 && !showGovernanceRedirect && (
            <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[11.5px] font-semibold text-[#1D4ED8]">
                <Sparkles className="h-3.5 w-3.5" />
                Instant FAQ answers before you submit
              </div>
              <div className="space-y-2">
                {faqMatches.map((art) => (
                  <div
                    key={art.id}
                    className="rounded-lg border border-[#DBEAFE] bg-white p-2.5 text-[12px]"
                  >
                    <div className="font-semibold text-[#0D0D0D]">{art.title}</div>
                    <p className="mt-0.5 text-[#404040]">{art.answer}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setSubject('')
                        setDescription('')
                        setDeflectedMsg(`Glad "${art.title}" helped — no ticket needed!`)
                      }}
                      className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-2.5 py-1 text-[11px] font-medium text-[#15803D] border border-[#BBF7D0]"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      This solved it
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened and any helpful details..."
            className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2.5 text-base text-[#0D0D0D] placeholder:text-[#9CA3AF] sm:text-sm"
          />

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              value={linkedAssetId}
              onChange={(e) => setLinkedAssetId(e.target.value)}
              placeholder="Asset ID (optional)"
              className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] placeholder:text-[#9CA3AF] sm:text-sm"
            />
            <input
              type="text"
              value={linkedPayslipPeriod}
              onChange={(e) => setLinkedPayslipPeriod(e.target.value)}
              placeholder="Payslip Period (optional)"
              className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] placeholder:text-[#9CA3AF] sm:text-sm"
            />
            <input
              type="text"
              value={attachmentLabel}
              onChange={(e) => setAttachmentLabel(e.target.value)}
              placeholder="Attachment label stub"
              className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] placeholder:text-[#9CA3AF] sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-[#6E6E6E]">
              Internal Agent Notes stay hidden from requesters.
            </span>
            <button
              type="button"
              onClick={handleCreate}
              disabled={!subject.trim() || !description.trim()}
              className="min-h-[42px] rounded-full bg-[#1A63DB] px-5 text-[12.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              Submit Ticket
            </button>
          </div>
          {deflectedMsg && (
            <div className="text-[12px] font-medium text-[#15803D]">{deflectedMsg}</div>
          )}
          {createdBanner && (
            <div className="text-[12px] font-medium text-[#15803D]">{createdBanner}</div>
          )}
        </div>
      </div>

      {/* Split Tickets + Detail Pane */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          <div className="text-[12px] font-semibold text-[#6E6E6E]">
            Tickets ({myTickets.length})
          </div>
          {myTickets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E5E5] p-5 text-center text-[12.5px] text-[#6E6E6E]">
              No tickets raised yet.
            </div>
          ) : (
            myTickets.map((t) => {
              const active = selectedTicket?.id === t.id
              const sla = computeSlaStatus(t, helpdeskSlaPolicies, nowMs)
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTicketId(t.id)}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#171717] bg-[#F9F9F8]'
                      : 'border-[#E5E5E5] bg-white hover:border-[#D4D4D4]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[11px] font-medium text-[#6E6E6E]">{t.id}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${STATUS_BADGE[t.status]}`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <div className="mt-1 text-[13px] font-semibold text-[#0D0D0D]">{t.subject}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#6E6E6E]">
                    <span>{t.category}</span>
                    <span>·</span>
                    <span>{t.priority}</span>
                    {sla.overallHealth === 'Breached' && (
                      <span className="font-medium text-[#B91C1C]">SLA Breached</span>
                    )}
                  </div>
                </button>
              )
            })
          )}
        </div>

        <div className="min-w-0 lg:col-span-7">
          {selectedTicket ? (
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EDEDED] pb-3">
                <div>
                  <div className="text-[11px] font-medium text-[#6E6E6E]">
                    {selectedTicket.id} · {selectedTicket.category} · {selectedTicket.priority}
                  </div>
                  <h4 className="mt-0.5 text-[15px] font-semibold text-[#0D0D0D]">
                    {selectedTicket.subject}
                  </h4>
                  <p className="mt-1 text-[12.5px] text-[#404040]">{selectedTicket.description}</p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_BADGE[selectedTicket.status]}`}
                >
                  {selectedTicket.status}
                </span>
              </div>

              {/* Conversation Thread (Public replies ONLY for requester safety) */}
              <div className="mt-3 space-y-2.5">
                {selectedTicket.comments
                  .filter((c) => !c.isInternalNote)
                  .map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] p-3 text-[12.5px]"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#6E6E6E]">
                        <span className="font-medium text-[#0D0D0D]">{c.authorName}</span>
                        <span>{new Date(c.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="mt-1 text-[#404040]">{c.body}</p>
                    </div>
                  ))}
              </div>

              {/* CSAT Rating on Resolved */}
              {selectedTicket.status === 'Resolved' && !selectedTicket.csatRating && (
                <div className="mt-4 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
                  <div className="text-[12.5px] font-semibold text-[#15803D]">
                    Rate your support experience (1–5)
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setCsatScore(star)}
                        className="p-1"
                        aria-label={`Rate ${star}`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= csatScore
                              ? 'fill-[#F59E0B] text-[#F59E0B]'
                              : 'text-[#9CA3AF]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    value={csatNote}
                    onChange={(e) => setCsatNote(e.target.value)}
                    placeholder="Optional feedback..."
                    className="mt-2 min-h-[40px] w-full rounded-xl border border-[#BBF7D0] bg-white px-3 text-base sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      submitHelpdeskCsat(selectedTicket.id, csatScore, csatNote)
                      setCsatNote('')
                    }}
                    className="mt-2 min-h-[40px] rounded-full bg-[#15803D] px-4 text-[12px] font-medium text-white"
                  >
                    Submit Rating & Close
                  </button>
                </div>
              )}

              {selectedTicket.csatRating && (
                <div className="mt-3 rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3 py-2 text-[12px] text-[#404040]">
                  CSAT Rating: <strong>{selectedTicket.csatRating}/5</strong>
                  {selectedTicket.csatFeedback ? ` — “${selectedTicket.csatFeedback}”` : ''}
                </div>
              )}

              {selectedTicket.status !== 'Closed' && (
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Add a public follow-up reply..."
                    className="min-h-[44px] flex-1 rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleSendReply}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[#1A63DB] px-4 text-[12.5px] font-medium text-white"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#E5E5E5] p-6 text-center text-[13px] text-[#6E6E6E]">
              Select a ticket to view updates.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
