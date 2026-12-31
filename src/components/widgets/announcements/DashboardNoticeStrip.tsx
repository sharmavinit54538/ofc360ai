import { CheckCircle2, Megaphone, Pin } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import { doesEmployeeMatchAudience } from '../../../lib/announcementUtils'

interface DashboardNoticeStripProps {
  onRunPrompt: (prompt: string) => void
}

export default function DashboardNoticeStrip({ onRunPrompt }: DashboardNoticeStripProps) {
  const {
    role,
    currentUser,
    announcements,
    announcementReceipts,
    markAnnouncementRead,
    acknowledgeAnnouncement,
  } = useHarchiq()

  const relevant = announcements
    .filter((a) => doesEmployeeMatchAudience(currentUser, role, a))
    .filter((a) => {
      const rec = announcementReceipts.find(
        (r) => r.announcementId === a.id && r.employeeId === currentUser.id
      )
      const isAcked = Boolean(
        rec?.acknowledgedAt && (rec.acknowledgedVersion ?? 1) === a.version
      )
      return a.pinned || (a.requireAcknowledgement && !isAcked) || !rec?.readAt
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    .slice(0, 2)

  if (relevant.length === 0) return null

  return (
    <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] p-3">
      <div className="mb-2 flex items-center justify-between text-[11px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#0D0D0D]">
          <Megaphone className="h-3.5 w-3.5 text-[#1A63DB]" />
          Noticeboard Updates
        </span>
        <button
          type="button"
          onClick={() => onRunPrompt('Announcements')}
          className="font-medium text-[#1A63DB] hover:underline"
        >
          View All
        </button>
      </div>
      <div className="space-y-1.5">
        {relevant.map((a) => {
          const rec = announcementReceipts.find(
            (r) => r.announcementId === a.id && r.employeeId === currentUser.id
          )
          const needsAck =
            a.requireAcknowledgement &&
            !(rec?.acknowledgedAt && (rec.acknowledgedVersion ?? 1) === a.version)

          return (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EDEDED] bg-white px-3 py-2 text-[12px]"
            >
              <div className="flex min-w-0 items-center gap-1.5">
                {a.pinned && <Pin className="h-3 w-3 shrink-0 text-[#6E6E6E]" />}
                <span className="truncate font-medium text-[#0D0D0D]">{a.title}</span>
              </div>
              {needsAck ? (
                <button
                  type="button"
                  onClick={() => acknowledgeAnnouncement(a.id, currentUser.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1A63DB] px-2.5 py-0.5 text-[10px] font-medium text-white"
                >
                  <CheckCircle2 className="h-3 w-3" /> Acknowledge
                </button>
              ) : !rec?.readAt ? (
                <button
                  type="button"
                  onClick={() => markAnnouncementRead(a.id, currentUser.id, true)}
                  className="shrink-0 rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[10px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
                >
                  Mark Read
                </button>
              ) : (
                <span className="shrink-0 text-[10px] text-[#8E8E8E]">Pinned</span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
