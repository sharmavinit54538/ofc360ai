import { Pin, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import {
  ANNOUNCEMENT_CATEGORIES,
  doesEmployeeMatchAudience,
  formatRelativeDate,
  getAudienceSummary,
} from '../../../lib/announcementUtils'
import AnnouncementDetailView from './AnnouncementDetailView'

interface AnnouncementFeedTabProps {
  initialFilter?: 'all' | 'unread' | 'needs-ack' | 'pinned'
  onRunPrompt: (prompt: string) => void
}

export default function AnnouncementFeedTab({
  initialFilter = 'all',
  onRunPrompt,
}: AnnouncementFeedTabProps) {
  const { role, currentUser, announcements, announcementReceipts } = useHarchiq()
  const [filter, setFilter] = useState<'all' | 'unread' | 'needs-ack' | 'pinned'>(initialFilter)
  const [catFilter, setCatFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const matching = useMemo(() => {
    const base = announcements.filter((a) =>
      doesEmployeeMatchAudience(currentUser, role, a)
    )
    const q = query.trim().toLowerCase()
    return base
      .filter((a) => {
        const rec = announcementReceipts.find(
          (r) => r.announcementId === a.id && r.employeeId === currentUser.id
        )
        const isRead = Boolean(rec?.readAt)
        const isAcked = Boolean(
          rec?.acknowledgedAt && (rec.acknowledgedVersion ?? 1) === a.version
        )
        if (filter === 'unread' && isRead) return false
        if (filter === 'needs-ack' && (!a.requireAcknowledgement || isAcked)) return false
        if (filter === 'pinned' && !a.pinned) return false
        if (catFilter !== 'All' && a.category !== catFilter) return false
        if (!q) return true
        return [a.title, a.body, a.authorName, a.category].join(' ').toLowerCase().includes(q)
      })
      .sort((a, b) => Number(b.pinned) - Number(a.pinned))
  }, [announcements, announcementReceipts, currentUser, role, filter, catFilter, query])

  const selected = announcements.find((a) => a.id === selectedId)
  if (selected) {
    return (
      <AnnouncementDetailView
        announcement={selected}
        onBack={() => setSelectedId(null)}
        onRunPrompt={onRunPrompt}
      />
    )
  }

  return (
    <div className="p-4">
      <div className="mb-3 flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8E8E]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notices, policies, or author..."
            className="w-full rounded-full border border-[#E5E5E5] bg-[#FAFAFA] py-2 pl-8 pr-3 text-base sm:py-1.5 sm:text-[12px]"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="rounded-full border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:py-1.5 sm:text-[12px]"
        >
          <option value="All">All Categories</option>
          {ANNOUNCEMENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {([
          { id: 'all', label: 'All' },
          { id: 'unread', label: 'Unread' },
          { id: 'needs-ack', label: 'Needs Ack' },
          { id: 'pinned', label: 'Pinned' },
        ] as const).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
              filter === f.id
                ? 'border-[#171717] bg-[#171717] text-white'
                : 'border-[#E5E5E5] bg-white text-[#525252] hover:bg-[#F4F4F4]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {matching.map((a) => {
          const rec = announcementReceipts.find(
            (r) => r.announcementId === a.id && r.employeeId === currentUser.id
          )
          const isRead = Boolean(rec?.readAt)
          const needsAck =
            a.requireAcknowledgement &&
            !(rec?.acknowledgedAt && (rec.acknowledgedVersion ?? 1) === a.version)
          const excerpt = a.body.split('\n')[0]

          return (
            <button
              key={a.id}
              type="button"
              onClick={() => setSelectedId(a.id)}
              className="block w-full rounded-2xl border border-[#E5E5E5] bg-white p-4 text-left transition-all hover:border-[#171717]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  {!isRead && <span className="h-2 w-2 rounded-full bg-[#1A63DB]" title="Unread" />}
                  {a.pinned && (
                    <span className="inline-flex items-center gap-1 font-medium text-[#0D0D0D]">
                      <Pin className="h-3 w-3" />
                    </span>
                  )}
                  <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 font-medium text-[#525252]">
                    {a.category}
                  </span>
                  {a.priority === 'Urgent' && (
                    <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 font-medium text-[#DC2626]">
                      Urgent
                    </span>
                  )}
                  {a.priority === 'Important' && (
                    <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 font-medium text-[#B45309]">
                      Important
                    </span>
                  )}
                  <span className="text-[#8E8E8E]">{getAudienceSummary(a)}</span>
                </div>

                {needsAck ? (
                  <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">
                    Ack Required
                  </span>
                ) : isRead ? (
                  <span className="text-[10px] text-[#8E8E8E]">Read</span>
                ) : (
                  <span className="text-[10px] font-medium text-[#1A63DB]">Unread</span>
                )}
              </div>

              <h4 className="mt-2 text-[14px] font-semibold text-[#0D0D0D]">{a.title}</h4>
              <p className="mt-1 line-clamp-2 text-[12px] text-[#6E6E6E]">{excerpt}</p>
              <div className="mt-2 text-[11px] text-[#8E8E8E]">
                {a.authorName} · {formatRelativeDate(a.publishAt)}
              </div>
            </button>
          )
        })}

        {matching.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#D4D4D4] p-8 text-center text-[12px] text-[#6E6E6E]">
            No announcements match this filter.
          </div>
        )}
      </div>
    </div>
  )
}
