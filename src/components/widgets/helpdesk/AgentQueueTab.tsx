import { AlertTriangle, ArrowUpRight, Lock, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeSlaStatus } from '../../../lib/helpdeskEngine'
import type { HelpdeskStatus } from '../../../types/hrms'
import AccessRestrictedCard from '../AccessRestrictedCard'

type QueueFilter =
  | 'All'
  | 'Unassigned'
  | 'Assigned to Me'
  | 'At Risk'
  | 'Breached'
  | 'Awaiting Info'
  | 'Resolved'

const FILTERS: QueueFilter[] = [
  'All',
  'Unassigned',
  'Assigned to Me',
  'At Risk',
  'Breached',
  'Awaiting Info',
  'Resolved',
]

const STATUSES: HelpdeskStatus[] = [
  'Open',
  'In Progress',
  'Awaiting Requester',
  'Resolved',
  'Closed',
]

const SLA_STYLE: Record<string, string> = {
  'On Track': 'border-[#E5E5E5] bg-[#F9F9F8] text-[#404040]',
  Met: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
  'At Risk': 'border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]',
  Breached: 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]',
}

interface AgentQueueTabProps {
  onRunPrompt?: (prompt: string) => void
}

export default function AgentQueueTab({ onRunPrompt }: AgentQueueTabProps) {
  const {
    role,
    setRole,
    currentUser,
    helpdeskTickets,
    helpdeskSlaPolicies,
    helpdeskCannedReplies,
    updateHelpdeskTicket,
    addHelpdeskComment,
  } = useHarchiq()

  const [filter, setFilter] = useState<QueueFilter>('All')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedBulkIds, setSelectedBulkIds] = useState<string[]>([])
  const [replyBody, setReplyBody] = useState('')
  const [isInternalNote, setIsInternalNote] = useState(false)

  if (role === 'employee') {
    return (
      <AccessRestrictedCard
        feature="Helpdesk Agent Queue"
        requiredRoles={['hr-admin', 'it-admin', 'executive', 'manager']}
        onSwitchRole={setRole}
      />
    )
  }

  const nowMs = Date.now()

  // Strict privacy rule: Payroll/HR tickets remain strictly hidden from it-admin
  const roleScopedTickets = useMemo(() => {
    return helpdeskTickets.filter((t) => {
      if (role === 'it-admin' && (t.category === 'Payroll & Tax' || t.category === 'HR & Policy')) {
        return false
      }
      if (role === 'manager') {
        return t.escalated || t.requesterDept === currentUser?.department
      }
      return true
    })
  }, [helpdeskTickets, role, currentUser])

  const filteredTickets = useMemo(() => {
    return roleScopedTickets.filter((t) => {
      const sla = computeSlaStatus(t, helpdeskSlaPolicies, nowMs)
      if (filter === 'Unassigned') return !t.assignedToName
      if (filter === 'Assigned to Me') return t.assignedToName === currentUser?.name
      if (filter === 'At Risk') return sla.overallHealth === 'At Risk' && t.status !== 'Resolved' && t.status !== 'Closed'
      if (filter === 'Breached') return sla.overallHealth === 'Breached' && t.status !== 'Resolved' && t.status !== 'Closed'
      if (filter === 'Awaiting Info') return t.status === 'Awaiting Requester'
      if (filter === 'Resolved') return t.status === 'Resolved' || t.status === 'Closed'
      return true
    })
  }, [roleScopedTickets, filter, helpdeskSlaPolicies, nowMs, currentUser])

  const activeTicket =
    filteredTickets.find((t) => t.id === selectedId) ?? filteredTickets[0] ?? null

  const toggleBulk = (id: string) => {
    setSelectedBulkIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleBulkAssignToMe = () => {
    const assignee = currentUser?.name ?? 'Agent'
    for (const id of selectedBulkIds) {
      updateHelpdeskTicket(id, { assignedToName: assignee, assignedToRole: role })
    }
    setSelectedBulkIds([])
  }

  const handlePostComment = () => {
    if (!activeTicket || !replyBody.trim()) return
    addHelpdeskComment(activeTicket.id, replyBody.trim(), isInternalNote)
    setReplyBody('')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`min-h-[36px] shrink-0 rounded-full border px-3 text-[12px] font-medium transition-colors ${
                filter === f
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#404040] hover:border-[#171717]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {selectedBulkIds.length > 0 && role !== 'executive' && (
          <button
            type="button"
            onClick={handleBulkAssignToMe}
            className="min-h-[36px] rounded-full bg-[#1A63DB] px-3.5 text-[12px] font-medium text-white"
          >
            Assign {selectedBulkIds.length} to Me
          </button>
        )}
      </div>

      {role === 'it-admin' && (
        <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3 py-2 text-[11.5px] text-[#6E6E6E]">
          Privacy enforced: <strong>Payroll & Tax</strong> and <strong>HR & Policy</strong> tickets
          are hidden from IT Admin view.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          {filteredTickets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E5E5] p-5 text-center text-[12.5px] text-[#6E6E6E]">
              No tickets match this filter.
            </div>
          ) : (
            filteredTickets.map((t) => {
              const sla = computeSlaStatus(t, helpdeskSlaPolicies, nowMs)
              const selected = activeTicket?.id === t.id
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={`cursor-pointer rounded-xl border p-3 transition-colors ${
                    selected
                      ? 'border-[#171717] bg-[#F9F9F8]'
                      : 'border-[#E5E5E5] bg-white hover:border-[#D4D4D4]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {role !== 'executive' && (
                        <input
                          type="checkbox"
                          checked={selectedBulkIds.includes(t.id)}
                          onChange={(e) => {
                            e.stopPropagation()
                            toggleBulk(t.id)
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="h-4 w-4 accent-[#1A63DB]"
                        />
                      )}
                      <span className="text-[11px] font-medium text-[#6E6E6E]">{t.id}</span>
                    </div>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${SLA_STYLE[sla.overallHealth]}`}
                    >
                      {sla.overallHealth}
                    </span>
                  </div>
                  <div className="mt-1 text-[13px] font-semibold text-[#0D0D0D]">{t.subject}</div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#6E6E6E]">
                    <span>{t.requesterName}</span>
                    <span>·</span>
                    <span>{t.category}</span>
                    <span>·</span>
                    <span>{t.assignedToName ?? 'Unassigned'}</span>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="min-w-0 lg:col-span-7">
          {activeTicket ? (
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EDEDED] pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6E6E6E]">
                    <span>{activeTicket.id}</span>
                    <span>·</span>
                    <span>{activeTicket.category}</span>
                    <span>·</span>
                    <span>{activeTicket.priority}</span>
                    {activeTicket.escalated && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2 py-0.5 font-medium text-[#B91C1C]">
                        <AlertTriangle className="h-3 w-3" />
                        Escalated
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1 text-[15px] font-semibold text-[#0D0D0D]">
                    {activeTicket.subject}
                  </h4>
                  <p className="mt-1 text-[12.5px] text-[#404040]">{activeTicket.description}</p>
                </div>

                {role !== 'executive' && (
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={activeTicket.status}
                      onChange={(e) =>
                        updateHelpdeskTicket(activeTicket.id, {
                          status: e.target.value as HelpdeskStatus,
                        })
                      }
                      className="min-h-[38px] rounded-xl border border-[#E5E5E5] bg-white px-2.5 text-[12px] text-[#0D0D0D]"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => updateHelpdeskTicket(activeTicket.id, { escalated: true })}
                      className="min-h-[38px] rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 text-[12px] font-medium text-[#B91C1C]"
                    >
                      Escalate
                    </button>
                  </div>
                )}
              </div>

              {/* Cross-module quick links */}
              {onRunPrompt && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {(activeTicket.category === 'IT & Hardware' || activeTicket.linkedAssetId) && (
                    <button
                      type="button"
                      onClick={() => onRunPrompt('Assets & Inventory')}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-3 text-[11.5px] font-medium text-[#1A63DB]"
                    >
                      Create Repair Ticket in Assets
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  )}
                  {activeTicket.category === 'Payroll & Tax' && (
                    <button
                      type="button"
                      onClick={() => onRunPrompt('variable input')}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-3 text-[11.5px] font-medium text-[#1A63DB]"
                    >
                      Open Payroll Variable Inputs
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              )}

              {/* Thread */}
              <div className="mt-3 space-y-2">
                {activeTicket.comments.map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-xl border p-3 text-[12.5px] ${
                      c.isInternalNote
                        ? 'border-[#FDE68A] bg-[#FFFBEB]'
                        : 'border-[#EDEDED] bg-[#F9F9F8]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1 font-medium text-[#0D0D0D]">
                        {c.isInternalNote && <Lock className="h-3 w-3 text-[#B45309]" />}
                        {c.authorName}
                        {c.isInternalNote && (
                          <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-semibold text-[#92400E]">
                            Internal Note
                          </span>
                        )}
                      </span>
                      <span className="text-[#6E6E6E]">
                        {new Date(c.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 text-[#404040]">{c.body}</p>
                  </div>
                ))}
              </div>

              {role !== 'executive' && (
                <div className="mt-4 space-y-2 border-t border-[#EDEDED] pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsInternalNote(false)}
                        className={`rounded-full px-3 py-1 text-[11.5px] font-medium ${
                          !isInternalNote
                            ? 'bg-[#1A63DB] text-white'
                            : 'bg-[#F4F4F4] text-[#404040]'
                        }`}
                      >
                        Public Reply
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsInternalNote(true)}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-medium ${
                          isInternalNote
                            ? 'bg-[#B45309] text-white'
                            : 'bg-[#FFFBEB] text-[#92400E]'
                        }`}
                      >
                        <Lock className="h-3 w-3" />
                        Internal Agent Note
                      </button>
                    </div>

                    <select
                      value=""
                      onChange={(e) => {
                        const found = helpdeskCannedReplies.find((r) => r.id === e.target.value)
                        if (found) setReplyBody(found.body)
                      }}
                      className="min-h-[34px] rounded-lg border border-[#E5E5E5] bg-white px-2 text-[11.5px] text-[#404040]"
                    >
                      <option value="">Insert canned reply…</option>
                      {helpdeskCannedReplies.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder={
                        isInternalNote
                          ? 'Write a private agent note (hidden from requester)...'
                          : 'Write a public reply to the requester...'
                      }
                      className={`min-h-[44px] flex-1 rounded-xl border px-3 text-base sm:text-sm ${
                        isInternalNote ? 'border-[#FDE68A] bg-[#FFFBEB]' : 'border-[#E5E5E5] bg-white'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={handlePostComment}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-[#1A63DB] px-4 text-[12.5px] font-medium text-white"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Post
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#E5E5E5] p-6 text-center text-[13px] text-[#6E6E6E]">
              Select a ticket from the queue to inspect SLA and respond.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
