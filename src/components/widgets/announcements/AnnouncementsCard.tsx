import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { doesEmployeeMatchAudience } from '../../../lib/announcementUtils'
import type { AnnouncementTabId } from '../../../types/hrms'
import AnnouncementComposerTab from './AnnouncementComposerTab'
import AnnouncementFeedTab from './AnnouncementFeedTab'
import ReadTrackingTab from './ReadTrackingTab'

interface AnnouncementsCardProps {
  initialTab?: AnnouncementTabId
  initialFilter?: 'all' | 'unread' | 'needs-ack' | 'pinned'
  onRunPrompt: (prompt: string) => void
}

export default function AnnouncementsCard({
  initialTab = 'feed',
  initialFilter = 'all',
  onRunPrompt,
}: AnnouncementsCardProps) {
  const { role, currentUser, announcements, announcementReceipts } = useHarchiq()
  const canManage = role !== 'employee'

  const tabs: { id: AnnouncementTabId; label: string }[] = [
    { id: 'feed', label: 'Feed' },
    ...(canManage ? [{ id: 'manage' as AnnouncementTabId, label: 'Create / Manage' }] : []),
    ...(canManage ? [{ id: 'tracking' as AnnouncementTabId, label: 'Read Tracking' }] : []),
  ]

  const [tab, setTab] = useState<AnnouncementTabId>(
    tabs.some((t) => t.id === initialTab) ? initialTab : 'feed'
  )

  const unreadCount = announcements
    .filter((a) => doesEmployeeMatchAudience(currentUser, role, a))
    .filter(
      (a) =>
        !announcementReceipts.some(
          (r) => r.announcementId === a.id && r.employeeId === currentUser.id && r.readAt
        )
    ).length

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#EDEDED] px-4 py-3">
        <div className="flex items-center gap-2">
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">Announcements</h3>
          {unreadCount > 0 && (
            <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-medium text-[#1A63DB]">
              {unreadCount} unread
            </span>
          )}
        </div>

        {canManage && tab !== 'manage' && (
          <button
            type="button"
            onClick={() => setTab('manage')}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#1554BE]"
          >
            <Plus className="h-3.5 w-3.5" /> Post Notice
          </button>
        )}
      </div>

      {tabs.length > 1 && (
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-[#EDEDED] bg-[#FAFAFA] px-3">
          {tabs.map((t) => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative shrink-0 whitespace-nowrap px-3 py-2.5 text-[12px] transition-colors ${
                  active ? 'font-medium text-[#0D0D0D]' : 'text-[#6E6E6E] hover:text-[#0D0D0D]'
                }`}
              >
                {t.label}
                {active && <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#1A63DB]" />}
              </button>
            )
          })}
        </div>
      )}

      {tab === 'feed' && (
        <AnnouncementFeedTab initialFilter={initialFilter} onRunPrompt={onRunPrompt} />
      )}
      {tab === 'manage' && <AnnouncementComposerTab onRunPrompt={onRunPrompt} />}
      {tab === 'tracking' && <ReadTrackingTab />}
    </div>
  )
}
