import { Archive, Copy, Eye, Pencil, Pin, Send } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { DEPARTMENTS, useHarchiq } from '../../../data/harchiqStore'
import {
  ANNOUNCEMENT_CATEGORIES,
  INTERNAL_ACTION_LINKS,
  doesEmployeeMatchAudience,
  getAudienceSummary,
} from '../../../lib/announcementUtils'
import type {
  Announcement,
  AnnouncementCategory,
  AnnouncementPriority,
  AnnouncementStatus,
  UserRole,
} from '../../../types/hrms'
import AnnouncementDetailView from './AnnouncementDetailView'

const BRANCHES = ['Jaipur HQ', 'Bengaluru Hub', 'Mumbai', 'Delhi NCR']
const ROLES: UserRole[] = ['hr-admin', 'executive', 'manager', 'employee', 'it-admin']

export default function AnnouncementComposerTab({
  onRunPrompt,
}: {
  onRunPrompt: (prompt: string) => void
}) {
  const {
    role,
    currentUser,
    employees,
    announcements,
    upsertAnnouncement,
    togglePinAnnouncement,
    archiveAnnouncement,
    publishAnnouncementNow,
    duplicateAnnouncement,
  } = useHarchiq()

  const isItAdmin = role === 'it-admin'
  const isManager = role === 'manager'

  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<AnnouncementCategory>(
    isItAdmin ? 'IT & Security' : 'Company News'
  )
  const [priority, setPriority] = useState<AnnouncementPriority>('Normal')
  const [body, setBody] = useState('')
  const [audienceType, setAudienceType] = useState<'Org-Wide' | 'Targeted'>(
    isManager ? 'Targeted' : 'Org-Wide'
  )
  const [targetDepartments, setTargetDepartments] = useState<string[]>(
    isManager ? [currentUser.department] : []
  )
  const [targetBranches, setTargetBranches] = useState<string[]>([])
  const [targetRoles, setTargetRoles] = useState<UserRole[]>([])
  const [pinned, setPinned] = useState(false)
  const [requireAck, setRequireAck] = useState(false)
  const [allowReactions, setAllowReactions] = useState(true)
  const [allowComments, setAllowComments] = useState(true)
  const [publishAt, setPublishAt] = useState(new Date().toISOString().slice(0, 16))
  const [attachmentLabel, setAttachmentLabel] = useState('')
  const [internalActionLink, setInternalActionLink] = useState('')
  const [bumpVersion, setBumpVersion] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [listFilter, setListFilter] = useState<'All' | AnnouncementStatus>('All')

  const draftPreview: Announcement = {
    id: editingId ?? 'PREVIEW',
    title: title || 'Untitled Announcement',
    body: body || 'Preview message body will appear here.',
    category,
    priority,
    status: 'Published',
    audienceType,
    targetDepartments,
    targetBranches,
    targetRoles,
    authorEmployeeId: currentUser.id,
    authorName: currentUser.name,
    authorRole: role,
    pinned,
    requireAcknowledgement: requireAck,
    allowReactions,
    allowComments,
    publishAt: new Date(publishAt).toISOString(),
    attachmentLabel: attachmentLabel || undefined,
    internalActionLink: internalActionLink || undefined,
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  const estimatedReach = useMemo(
    () =>
      employees.filter((e) =>
        doesEmployeeMatchAudience(e, e.role, {
          ...draftPreview,
          status: 'Published',
          publishAt: '2000-01-01',
        })
      ).length,
    [employees, audienceType, targetDepartments, targetBranches, targetRoles]
  )

  const toggleItem = <T extends string>(list: T[], val: T, setter: (v: T[]) => void) => {
    setter(list.includes(val) ? list.filter((i) => i !== val) : [...list, val])
  }

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setBody('')
    setPinned(false)
    setRequireAck(false)
    setBumpVersion(false)
    setAttachmentLabel('')
    setInternalActionLink('')
    setPreviewOpen(false)
  }

  const handleSave = (status: AnnouncementStatus, e?: FormEvent) => {
    e?.preventDefault()
    if (!title.trim() || !body.trim()) return
    const isFuture = new Date(publishAt).getTime() > Date.now() + 60000
    const finalStatus: AnnouncementStatus =
      status === 'Draft' ? 'Draft' : isFuture ? 'Scheduled' : 'Published'

    upsertAnnouncement({
      id: editingId ?? undefined,
      bumpVersion: Boolean(editingId && bumpVersion),
      title: title.trim(),
      body: body.trim(),
      category,
      priority,
      status: finalStatus,
      audienceType,
      targetDepartments,
      targetBranches,
      targetRoles,
      authorEmployeeId: currentUser.id,
      authorName: currentUser.name,
      authorRole: role,
      pinned,
      requireAcknowledgement: requireAck,
      allowReactions,
      allowComments,
      publishAt: new Date(publishAt).toISOString(),
      attachmentLabel: attachmentLabel.trim() || undefined,
      internalActionLink: internalActionLink || undefined,
    })
    resetForm()
  }

  const startEdit = (a: Announcement) => {
    setEditingId(a.id)
    setTitle(a.title)
    setCategory(a.category)
    setPriority(a.priority)
    setBody(a.body)
    setAudienceType(a.audienceType)
    setTargetDepartments(a.targetDepartments)
    setTargetBranches(a.targetBranches)
    setTargetRoles(a.targetRoles)
    setPinned(a.pinned)
    setRequireAck(a.requireAcknowledgement)
    setAllowReactions(a.allowReactions)
    setAllowComments(a.allowComments)
    setPublishAt(a.publishAt.slice(0, 16))
    setAttachmentLabel(a.attachmentLabel ?? '')
    setInternalActionLink(a.internalActionLink ?? '')
    setBumpVersion(false)
    setPreviewOpen(false)
  }

  const managedList = announcements.filter((a) => {
    if (role === 'manager' && a.authorEmployeeId !== currentUser.id) return false
    if (role === 'it-admin' && a.category !== 'IT & Security') return false
    if (listFilter !== 'All' && a.status !== listFilter) return false
    return true
  })

  if (previewOpen) {
    return (
      <AnnouncementDetailView
        announcement={draftPreview}
        isPreview
        onBack={() => setPreviewOpen(false)}
        onRunPrompt={onRunPrompt}
      />
    )
  }

  const inputCls =
    'mt-1 w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px] text-[#0D0D0D] focus:border-[#171717] focus:outline-none'

  return (
    <div className="space-y-5 p-4">
      <form onSubmit={(e) => handleSave('Published', e)} className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[13px] font-semibold text-[#0D0D0D]">
            {editingId ? `Editing ${editingId}` : 'Compose Announcement'}
          </h4>
          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-medium text-[#1A63DB]">
            Estimated reach: {estimatedReach} employees
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-[11px] font-medium text-[#525252]">Title *</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Clear notice headline..." className={inputCls} />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#525252]">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as AnnouncementCategory)} className={inputCls}>
              {(isItAdmin ? ['IT & Security'] : ANNOUNCEMENT_CATEGORIES).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#525252]">Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as AnnouncementPriority)} className={inputCls}>
              <option value="Normal">Normal</option>
              <option value="Important">Important</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-[11px] font-medium text-[#525252]">Message Body * (use "- " for bullets)</label>
            <textarea rows={4} required value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write the announcement details..." className={inputCls} />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#525252]">Publish Date / Time</label>
            <input type="datetime-local" value={publishAt} onChange={(e) => setPublishAt(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#525252]">Internal Action Link</label>
            <select value={internalActionLink} onChange={(e) => setInternalActionLink(e.target.value)} className={inputCls}>
              <option value="">None</option>
              {INTERNAL_ACTION_LINKS.map((l) => <option key={l.label} value={l.label}>{l.label}</option>)}
            </select>
          </div>
        </div>

        {/* Audience Targeting */}
        {!isManager && (
          <div className="flex items-center gap-2 pt-1">
            {(['Org-Wide', 'Targeted'] as const).map((mode) => (
              <button key={mode} type="button" onClick={() => setAudienceType(mode)} className={`rounded-full border px-3 py-1 text-[11px] font-medium ${audienceType === mode ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E5E5E5] bg-white text-[#525252]'}`}>
                {mode}
              </button>
            ))}
          </div>
        )}

        {audienceType === 'Targeted' && (
          <div className="space-y-2 rounded-xl border border-[#EDEDED] bg-white p-3 text-[11px]">
            <div>
              <span className="font-medium text-[#525252]">Departments:</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {(isManager ? [currentUser.department] : DEPARTMENTS).map((d) => (
                  <button key={d} type="button" onClick={() => toggleItem(targetDepartments, d, setTargetDepartments)} className={`rounded-full border px-2 py-0.5 ${targetDepartments.includes(d) ? 'border-[#1A63DB] bg-[#EFF6FF] text-[#1A63DB]' : 'border-[#E5E5E5] text-[#525252]'}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="font-medium text-[#525252]">Branches:</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {BRANCHES.map((b) => (
                  <button key={b} type="button" onClick={() => toggleItem(targetBranches, b, setTargetBranches)} className={`rounded-full border px-2 py-0.5 ${targetBranches.includes(b) ? 'border-[#1A63DB] bg-[#EFF6FF] text-[#1A63DB]' : 'border-[#E5E5E5] text-[#525252]'}`}>
                    {b}
                  </button>
                ))}
              </div>
            </div>
            {!isManager && (
              <div>
                <span className="font-medium text-[#525252]">Roles:</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {ROLES.map((r) => (
                    <button key={r} type="button" onClick={() => toggleItem(targetRoles, r, setTargetRoles)} className={`rounded-full border px-2 py-0.5 capitalize ${targetRoles.includes(r) ? 'border-[#1A63DB] bg-[#EFF6FF] text-[#1A63DB]' : 'border-[#E5E5E5] text-[#525252]'}`}>
                      {r.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-3 text-[11px] text-[#525252]">
          {!isManager && (
            <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} className="accent-[#171717]" /> Pin to Dashboard</label>
          )}
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={requireAck} onChange={(e) => setRequireAck(e.target.checked)} className="accent-[#171717]" /> Require Acknowledgement</label>
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={allowReactions} onChange={(e) => setAllowReactions(e.target.checked)} className="accent-[#171717]" /> Reactions</label>
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={allowComments} onChange={(e) => setAllowComments(e.target.checked)} className="accent-[#171717]" /> Comments</label>
        </div>

        {editingId && (
          <label className="flex items-center gap-2 rounded-xl border border-[#FEF3C7] bg-[#FFFBEB] px-3 py-2 text-[11px] text-[#92400E]">
            <input type="checkbox" checked={bumpVersion} onChange={(e) => setBumpVersion(e.target.checked)} className="accent-[#171717]" />
            <span>Material change — bump version & re-request acknowledgement</span>
          </label>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#EAEAEA] pt-3">
          {editingId && <button type="button" onClick={resetForm} className="rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px]">Cancel Edit</button>}
          <button type="button" onClick={() => setPreviewOpen(true)} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium">
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
          <button type="button" onClick={() => handleSave('Draft')} className="rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium">
            Save Draft
          </button>
          <button type="submit" className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[#1554BE]">
            <Send className="h-3.5 w-3.5" /> {new Date(publishAt).getTime() > Date.now() + 60000 ? 'Schedule' : 'Publish Now'}
          </button>
        </div>
      </form>

      {/* Managed Queue */}
      <div>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {(['All', 'Published', 'Scheduled', 'Draft', 'Archived'] as const).map((st) => (
            <button key={st} type="button" onClick={() => setListFilter(st)} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${listFilter === st ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E5E5E5] bg-white text-[#525252]'}`}>
              {st}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[#F4F4F4] rounded-xl border border-[#EDEDED]">
          {managedList.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-[12px]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#0D0D0D]">{a.title}</span>
                  <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] text-[#525252]">{a.status}</span>
                </div>
                <div className="text-[11px] text-[#6E6E6E]">{a.id} · {getAudienceSummary(a)} · v{a.version}</div>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {a.status !== 'Published' && (
                  <button type="button" onClick={() => publishAnnouncementNow(a.id)} className="rounded-full bg-[#171717] px-2.5 py-1 text-[10px] font-medium text-white">Publish</button>
                )}
                <button type="button" onClick={() => startEdit(a)} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] hover:bg-[#F4F4F4]" title="Edit"><Pencil className="h-3 w-3" /></button>
                {!isManager && (
                  <button type="button" onClick={() => togglePinAnnouncement(a.id)} className={`flex h-7 w-7 items-center justify-center rounded-full border ${a.pinned ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#E5E5E5] hover:bg-[#F4F4F4]'}`} title="Pin/Unpin"><Pin className="h-3 w-3" /></button>
                )}
                <button type="button" onClick={() => duplicateAnnouncement(a.id)} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] hover:bg-[#F4F4F4]" title="Duplicate"><Copy className="h-3 w-3" /></button>
                {a.status !== 'Archived' && (
                  <button type="button" onClick={() => archiveAnnouncement(a.id)} className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5E5E5] hover:bg-[#FEF2F2] hover:text-[#DC2626]" title="Archive"><Archive className="h-3 w-3" /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
