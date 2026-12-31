import { ArrowLeft, Check, CheckCircle2, Copy, ExternalLink, MessageSquare, Pin } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import {
  ANNOUNCEMENT_EMOJIS,
  INTERNAL_ACTION_LINKS,
  formatAnnouncementCopyText,
  formatRelativeDate,
  getAudienceSummary,
} from '../../../lib/announcementUtils'
import type { Announcement } from '../../../types/hrms'

interface AnnouncementDetailViewProps {
  announcement: Announcement
  onBack?: () => void
  onRunPrompt: (prompt: string) => void
  isPreview?: boolean
}

function renderSafeBody(body: string) {
  const lines = body.split('\n')
  return (
    <div className="space-y-2 text-[14px] leading-relaxed text-[#2F2F2F]">
      {lines.map((line, i) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={i} className="h-1" />
        if (trimmed.startsWith('- ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6E6E6E]" />
              <span>{trimmed.slice(2)}</span>
            </div>
          )
        }
        return <p key={i}>{line}</p>
      })}
    </div>
  )
}

export default function AnnouncementDetailView({
  announcement,
  onBack,
  onRunPrompt,
  isPreview = false,
}: AnnouncementDetailViewProps) {
  const {
    role,
    currentUser,
    announcementReceipts,
    announcementReactions,
    announcementComments,
    markAnnouncementRead,
    acknowledgeAnnouncement,
    toggleAnnouncementReaction,
    addAnnouncementComment,
    togglePinCommentAnswer,
  } = useHarchiq()

  const [copied, setCopied] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [commentsOpen, setCommentsOpen] = useState(true)

  const receipt = announcementReceipts.find(
    (r) => r.announcementId === announcement.id && r.employeeId === currentUser.id
  )
  const isAcked = Boolean(
    receipt?.acknowledgedAt && (receipt.acknowledgedVersion ?? 1) === announcement.version
  )

  useEffect(() => {
    if (!isPreview && !receipt?.readAt) {
      markAnnouncementRead(announcement.id, currentUser.id, true)
    }
  }, [isPreview, receipt?.readAt, announcement.id, currentUser.id, markAnnouncementRead])

  const comments = announcementComments.filter((c) => c.announcementId === announcement.id)
  const canModerate =
    role === 'hr-admin' ||
    role === 'executive' ||
    (role === 'it-admin' && announcement.category === 'IT & Security') ||
    (role === 'manager' && announcement.authorEmployeeId === currentUser.id)

  const actionMeta = announcement.internalActionLink
    ? INTERNAL_ACTION_LINKS.find((l) => l.label === announcement.internalActionLink)
    : undefined

  const handleCopy = () => {
    navigator.clipboard?.writeText(formatAnnouncementCopyText(announcement)).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const submitComment = (e: FormEvent) => {
    e.preventDefault()
    if (!commentText.trim() || isPreview) return
    addAnnouncementComment(announcement.id, commentText)
    setCommentText('')
  }

  return (
    <div className="space-y-4 p-4 sm:p-5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium text-[#525252] hover:bg-[#F4F4F4] hover:text-[#0D0D0D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Feed
        </button>
      )}

      {/* Header Badges */}
      <div>
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {announcement.pinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F4F4] px-2 py-0.5 font-medium text-[#0D0D0D]">
              <Pin className="h-3 w-3" /> Pinned
            </span>
          )}
          <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 font-medium text-[#525252]">
            {announcement.category}
          </span>
          {announcement.priority === 'Urgent' && (
            <span className="rounded-full bg-[#FEF2F2] px-2.5 py-0.5 font-medium text-[#DC2626]">
              Urgent
            </span>
          )}
          {announcement.priority === 'Important' && (
            <span className="rounded-full bg-[#FFFBEB] px-2.5 py-0.5 font-medium text-[#B45309]">
              Important
            </span>
          )}
          <span className="rounded-full border border-[#E5E5E5] px-2.5 py-0.5 text-[#6E6E6E]">
            {getAudienceSummary(announcement)}
          </span>
        </div>

        <h3 className="mt-2.5 text-[18px] font-semibold leading-snug tracking-[-0.015em] text-[#0D0D0D]">
          {announcement.title}
        </h3>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[#6E6E6E]">
          <span>By <strong className="font-medium text-[#0D0D0D]">{announcement.authorName}</strong></span>
          <span>·</span>
          <span>{formatRelativeDate(announcement.publishAt)}</span>
          <span>·</span>
          <span>v{announcement.version}</span>
        </div>
      </div>

      {/* Safe Formatted Body */}
      <div className="rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-4">
        {renderSafeBody(announcement.body)}
        {announcement.attachmentLabel && (
          <div className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#525252]">
            📎 {announcement.attachmentLabel}
          </div>
        )}
      </div>

      {/* Actions Row */}
      <div className="flex flex-wrap items-center gap-2">
        {announcement.requireAcknowledgement && !isPreview && (
          isAcked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0FDF4] px-3.5 py-1.5 text-[12px] font-medium text-[#15803D]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Acknowledged (v{announcement.version})
            </span>
          ) : (
            <button
              type="button"
              onClick={() => acknowledgeAnnouncement(announcement.id, currentUser.id)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[#1554BE]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Acknowledge Update
            </button>
          )
        )}

        {actionMeta && (
          <button
            type="button"
            onClick={() => onRunPrompt(actionMeta.prompt)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#171717] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
          >
            <ExternalLink className="h-3.5 w-3.5" /> {actionMeta.label}
          </button>
        )}

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied Summary' : 'Copy Summary'}
        </button>

        {!isPreview && receipt?.readAt && (
          <button
            type="button"
            onClick={() => markAnnouncementRead(announcement.id, currentUser.id, false)}
            className="ml-auto text-[11px] text-[#8E8E8E] hover:text-[#0D0D0D] hover:underline"
          >
            Mark Unread
          </button>
        )}
      </div>

      {/* Reactions */}
      {announcement.allowReactions && !isPreview && (
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#EDEDED] pt-3">
          {ANNOUNCEMENT_EMOJIS.map((emoji) => {
            const count = announcementReactions.filter(
              (r) => r.announcementId === announcement.id && r.emoji === emoji
            ).length
            const mine = announcementReactions.some(
              (r) =>
                r.announcementId === announcement.id &&
                r.employeeId === currentUser.id &&
                r.emoji === emoji
            )
            return (
              <button
                key={emoji}
                type="button"
                onClick={() => toggleAnnouncementReaction(announcement.id, currentUser.id, emoji)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] transition-colors ${
                  mine
                    ? 'border-[#1A63DB] bg-[#EFF6FF] text-[#1A63DB]'
                    : 'border-[#E5E5E5] bg-white text-[#525252] hover:bg-[#F4F4F4]'
                }`}
              >
                <span>{emoji}</span>
                {count > 0 && <span className="text-[11px] font-medium tabular-nums">{count}</span>}
              </button>
            )
          })}
        </div>
      )}

      {/* Comments & Q&A */}
      {announcement.allowComments && !isPreview && (
        <div className="border-t border-[#EDEDED] pt-3">
          <button
            type="button"
            onClick={() => setCommentsOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0D0D0D]"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#6E6E6E]" />
            Comments & Q&A ({comments.length})
          </button>

          {commentsOpen && (
            <div className="mt-3 space-y-2.5">
              {comments.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-xl border p-3 text-[12px] ${
                    c.isPinnedAnswer ? 'border-[#DCFCE7] bg-[#F0FDF4]' : 'border-[#EDEDED] bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-[#0D0D0D]">
                      {c.authorName}
                      {c.isPinnedAnswer && (
                        <span className="ml-2 rounded-full bg-[#15803D] px-2 py-0.5 text-[10px] text-white">
                          Pinned Answer
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] text-[#8E8E8E]">
                      <span>{c.createdAt}</span>
                      {canModerate && (
                        <button
                          type="button"
                          onClick={() => togglePinCommentAnswer(c.id)}
                          className="font-medium text-[#1A63DB] hover:underline"
                        >
                          {c.isPinnedAnswer ? 'Unpin' : 'Pin Answer'}
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-[#404040]">{c.text}</p>
                </div>
              ))}

              <form onSubmit={submitComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Ask a question or leave a reply..."
                  className="min-w-0 flex-1 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-2 text-base sm:text-[12px] focus:border-[#171717] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-[#0D0D0D] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#262626]"
                >
                  Post
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
