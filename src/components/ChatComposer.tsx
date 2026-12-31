import {
  ArrowUp,
  AudioLines,
  BarChart3,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  FileText,
  GitBranch,
  GraduationCap,
  Laptop,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MapPin,
  Megaphone,
  Mic,
  Plane,
  Plug,
  Plus,
  ShieldCheck,
  Target,
  UserPlus,
  UtensilsCrossed,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type RefObject } from 'react'
import { useHarchiq } from '../data/harchiqStore'
import { useQuickDictation } from '../hooks/useVoiceMode'
import type { VoiceLang } from '../lib/spokenReplies'
import type { PluginId } from '../types/hrms'
import { PLUGIN_CATALOG } from './widgets/PluginsManagerCard'

const QUICK_ACTIONS: Array<{
  label: string
  prompt: string
  icon: typeof UserPlus
  pluginId?: PluginId
}> = [
  { label: 'Add Employee', prompt: 'Add a new employee', icon: UserPlus },
  { label: 'Open Dashboard', prompt: 'Show my dashboard', icon: LayoutDashboard },
  { label: 'Apply Leave', prompt: 'Apply leave', icon: CalendarDays, pluginId: 'attendance-leave' },
  { label: 'View Org Tree', prompt: 'View Org Tree', icon: GitBranch },
  { label: 'Assets & Inventory', prompt: 'Assets & Inventory', icon: Laptop, pluginId: 'assets' },
  { label: 'Announcements', prompt: 'Announcements', icon: Megaphone, pluginId: 'announcements' },
  { label: 'Analytics & Reports', prompt: 'Analytics', icon: BarChart3, pluginId: 'analytics' },
  { label: 'Documents & ID', prompt: 'Documents & ID', icon: FileText, pluginId: 'documents' },
  { label: 'Recruitment & Hiring', prompt: 'Recruitment & Hiring', icon: Briefcase, pluginId: 'recruitment' },
  { label: 'Performance & OKRs', prompt: 'Performance & OKRs', icon: Target, pluginId: 'performance' },
  { label: 'Offboarding & Exits', prompt: 'Offboarding & Exits', icon: LogOut, pluginId: 'offboarding' },
  { label: 'Governance', prompt: 'Governance', icon: ShieldCheck, pluginId: 'governance' },
  { label: 'Shifts & Timesheets', prompt: 'Shifts & Timesheets', icon: CalendarClock, pluginId: 'shifts' },
  { label: 'Onboarding', prompt: 'Onboarding', icon: UserPlus, pluginId: 'onboarding' },
  { label: 'Helpdesk', prompt: 'Helpdesk', icon: LifeBuoy, pluginId: 'helpdesk' },
  { label: 'Travel & Expenses', prompt: 'Travel & Expenses', icon: Plane, pluginId: 'travel' },
  { label: 'Room & Desk Booking', prompt: 'Book room', icon: Building2, pluginId: 'booking' },
  { label: 'LMS & Skills', prompt: 'LMS & Skills', icon: GraduationCap, pluginId: 'lms' },
  { label: 'Field Visits', prompt: 'Field visits', icon: MapPin, pluginId: 'field-visits' },
  { label: 'Canteen & Events', prompt: 'Canteen', icon: UtensilsCrossed, pluginId: 'canteen' },
  { label: 'Plugins', prompt: 'Plugins', icon: Plug },
]

interface ChatComposerProps {
  value: string
  onChange: (val: string) => void
  onSubmit: (prompt: string) => void
  onOpenVoiceMode: () => void
  voiceLang: VoiceLang
  inputRef: RefObject<HTMLTextAreaElement | null>
  compact?: boolean
}

export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  onOpenVoiceMode,
  voiceLang,
  inputRef,
  compact = false,
}: ChatComposerProps) {
  const { enabledPlugins } = useHarchiq()
  const visibleActions = QUICK_ACTIONS.filter(
    (a) => !a.pluginId || enabledPlugins[a.pluginId]
  )
  const [plusOpen, setPlusOpen] = useState(false)
  const [mentionDismissed, setMentionDismissed] = useState(false)
  const [mentionIndex, setMentionIndex] = useState(0)
  const popoverRef = useRef<HTMLDivElement | null>(null)

  const mentionMatch = useMemo(() => value.match(/(?:^|\s)@([^\s@]*)$/), [value])
  const mentionQuery = mentionMatch ? mentionMatch[1].toLowerCase() : null

  const matchedPlugins = useMemo(() => {
    if (mentionQuery === null) return []
    return PLUGIN_CATALOG.filter((p) => {
      if (!mentionQuery) return true
      return `${p.name} ${p.id} ${p.prompt} ${p.description}`
        .toLowerCase()
        .includes(mentionQuery)
    })
  }, [mentionQuery])

  const showMentionMenu = mentionQuery !== null && !mentionDismissed && matchedPlugins.length > 0

  useEffect(() => {
    setMentionIndex(0)
    setMentionDismissed(false)
  }, [mentionQuery])

  const { listening: isDictating, toggle: toggleDictation, stop: stopDictation } =
    useQuickDictation(voiceLang, (transcript) => {
      onChange(transcript)
      inputRef.current?.focus()
    })

  // Auto-grow textarea height smoothly up to 120px
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }, [value, inputRef])

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPlusOpen(false)
      }
    }
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setPlusOpen(false)
    }
    window.addEventListener('mousedown', onClickOutside)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('mousedown', onClickOutside)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const submitCurrent = () => {
    if (isDictating) stopDictation()
    if (!value.trim()) return
    onSubmit(value)
    setPlusOpen(false)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    submitCurrent()
  }

  const selectMentionPlugin = (prompt: string) => {
    if (isDictating) stopDictation()
    onChange('')
    setMentionDismissed(true)
    setPlusOpen(false)
    onSubmit(prompt)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (showMentionMenu) {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setMentionIndex((i) => (i + 1) % matchedPlugins.length)
        return
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setMentionIndex((i) => (i - 1 + matchedPlugins.length) % matchedPlugins.length)
        return
      }
      if ((e.key === 'Enter' && !e.shiftKey) || e.key === 'Tab') {
        e.preventDefault()
        const chosen = matchedPlugins[mentionIndex]
        if (chosen) selectMentionPlugin(chosen.prompt)
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        setMentionDismissed(true)
        return
      }
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      submitCurrent()
    }
  }

  const hasText = value.trim().length > 0

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative mx-auto w-full rounded-[24px] border border-[#E5E5E5] bg-white px-2.5 transition-shadow focus-within:border-[#D4D4D4] sm:rounded-full ${
        compact
          ? 'max-w-[920px] py-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.05)]'
          : 'max-w-[720px] py-2 shadow-[0_6px_28px_rgba(0,0,0,0.06)]'
      }`}
    >
      {/* @ Plugin Mentions Popover (ChatGPT minimalist style) */}
      {showMentionMenu && (
        <div
          role="listbox"
          aria-label="Plugins"
          className="absolute bottom-[calc(100%+8px)] left-0 z-50 w-[260px] max-w-[calc(100vw-24px)] animate-harchiq-rise overflow-hidden rounded-2xl border border-[#EDEDED] bg-white p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.08)]"
        >
          <div className="harchiq-scroll max-h-[260px] overflow-y-auto">
            {matchedPlugins.map((plugin, idx) => {
              const Icon = plugin.icon
              const active = idx === mentionIndex
              return (
                <button
                  key={plugin.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setMentionIndex(idx)}
                  onClick={() => selectMentionPlugin(plugin.prompt)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
                    active ? 'bg-[#F4F4F4]' : 'hover:bg-[#F4F4F4]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-[#525252]" strokeWidth={1.7} />
                  <span className="truncate text-[13.5px] font-medium text-[#0D0D0D]">
                    {plugin.name}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}
      <div className="flex items-end gap-1 sm:items-center sm:gap-1.5">
        {/* Left + Quick Actions Button */}
        <div ref={popoverRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => setPlusOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#525252] transition-colors hover:bg-[#F4F4F4] hover:text-[#0D0D0D] sm:h-8 sm:w-8"
            aria-label="Quick actions"
            title="Quick actions"
          >
            <Plus className="h-[19px] w-[19px]" strokeWidth={1.75} />
          </button>

          {plusOpen && (
            <div className="absolute bottom-12 left-0 z-40 w-[210px] max-w-[calc(100vw-24px)] animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-white p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.08)]">
              {visibleActions.map((action) => {
                const Icon = action.icon
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={() => {
                      onSubmit(action.prompt)
                      setPlusOpen(false)
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
                  >
                    <Icon className="h-4 w-4 text-[#6E6E6E]" strokeWidth={1.75} />
                    <span>{action.label}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Auto-growing Prompt Textarea */}
        <textarea
          ref={inputRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isDictating ? 'Listening...' : 'Ask Ofc360...'}
          className={`harchiq-scroll max-h-[120px] min-h-[40px] min-w-0 flex-1 resize-none bg-transparent px-1 py-2 text-base leading-[1.4] placeholder-[#8E8E8E] focus:outline-none sm:min-h-[32px] sm:py-1.5 sm:text-[14px] ${
            isDictating ? 'text-[#525252]' : 'text-[#0D0D0D]'
          }`}
          aria-label="Ask Ofc360 prompt input"
        />

        {/* Quick Dictation Mic Button */}
        <button
          type="button"
          onClick={toggleDictation}
          className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors sm:h-8 sm:w-8 ${
            isDictating
              ? 'bg-[#FEE2E2] text-[#DC2626]'
              : 'text-[#525252] hover:bg-[#F4F4F4] hover:text-[#0D0D0D]'
          }`}
          aria-label={isDictating ? 'Stop dictation' : 'Start voice dictation'}
          title={isDictating ? 'Stop dictation' : 'Dictate prompt'}
        >
          {isDictating ? (
            <span className="animate-pulse-dot h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
          ) : (
            <Mic className="h-[18px] w-[18px]" strokeWidth={1.75} />
          )}
        </button>

        {/* Blue circular Live Voice Mode / Send button */}
        <button
          type={hasText ? 'submit' : 'button'}
          onClick={!hasText ? onOpenVoiceMode : undefined}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1A63DB] text-white transition-transform hover:bg-[#1554BE] active:scale-95 sm:h-8 sm:w-8"
          aria-label={hasText ? 'Send prompt' : 'Open Live Voice Mode'}
          title={hasText ? 'Send' : 'Live Voice Mode'}
        >
          {hasText ? (
            <ArrowUp className="h-4 w-4" strokeWidth={2.2} />
          ) : (
            <AudioLines className="h-4 w-4" strokeWidth={2} />
          )}
        </button>
      </div>
    </form>
  )
}
