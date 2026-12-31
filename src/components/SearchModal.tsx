import {
  ArrowRight,
  LayoutDashboard,
  MessageSquare,
  Plug,
  Search,
  User,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useHarchiq } from '../data/harchiqStore'
import { PLUGIN_CATALOG } from './widgets/PluginsManagerCard'
import type { HistoryItem } from './LeftRail'

interface SearchModalProps {
  open: boolean
  onClose: () => void
  onRunPrompt: (prompt: string) => void
  onJumpToMessage: (messageId: string) => void
  history: HistoryItem[]
}

const CORE_ACTIONS = [
  { id: 'dashboard', label: 'Dashboard', desc: 'Open your role dashboard', prompt: 'Show my dashboard' },
  { id: 'directory', label: 'Directory', desc: 'Browse all employees', prompt: 'All employees' },
  { id: 'org-tree', label: 'Org Tree', desc: 'Interactive 3D orbital hierarchy', prompt: 'View Org Tree' },
  { id: 'plugins', label: 'Plugins', desc: 'Enable or disable workspace modules', prompt: 'Plugins' },
]

export default function SearchModal({
  open,
  onClose,
  onRunPrompt,
  onJumpToMessage,
  history,
}: SearchModalProps) {
  const { employees, enabledPlugins } = useHarchiq()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const q = query.trim().toLowerCase()

  const matchedEmployees = useMemo(() => {
    if (!q) return employees.slice(0, 4)
    return employees
      .filter((e) =>
        `${e.name} ${e.id} ${e.email} ${e.designation} ${e.department}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6)
  }, [employees, q])

  const matchedCore = useMemo(() => {
    if (!q) return CORE_ACTIONS
    return CORE_ACTIONS.filter((a) =>
      `${a.label} ${a.desc}`.toLowerCase().includes(q)
    )
  }, [q])

  const matchedPlugins = useMemo(() => {
    if (!q) return PLUGIN_CATALOG.filter((p) => enabledPlugins[p.id]).slice(0, 4)
    return PLUGIN_CATALOG.filter((p) =>
      `${p.name} ${p.description} ${p.prompt}`.toLowerCase().includes(q)
    ).slice(0, 6)
  }, [q, enabledPlugins])

  const matchedHistory = useMemo(() => {
    if (!q) return history.slice(-3).reverse()
    return history
      .filter((h) => h.prompt.toLowerCase().includes(q))
      .slice(-4)
      .reverse()
  }, [history, q])

  if (!open) return null

  const runAndClose = (prompt: string) => {
    onRunPrompt(prompt)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-3 pt-[12vh] backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-2xl"
      >
        {/* Search Input Row */}
        <div className="border-b border-[#EDEDED] px-3 py-2.5">
          <div className="ofc-pill-input flex items-center gap-2.5 px-3.5 py-2">
            <Search className="h-4 w-4 shrink-0 text-[#6E6E6E]" />
            <input
              ref={inputRef}
              type="text"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) {
                  runAndClose(query.trim())
                }
              }}
              placeholder="Search employees, modules, plugins, or ask anything..."
              className="min-w-0 flex-1 bg-transparent text-base text-[#0D0D0D] outline-none placeholder:text-[#9CA3AF] sm:text-sm"
            />
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#6E6E6E] hover:text-[#0D0D0D]"
              aria-label="Close search"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="max-h-[60dvh] space-y-3 overflow-y-auto p-3">
          {q && (
            <button
              type="button"
              onClick={() => runAndClose(query.trim())}
              className="flex w-full items-center justify-between rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5 text-left text-[13px] font-medium text-[#1D4ED8]"
            >
              <span className="truncate">Ask Ofc360: “{query.trim()}”</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          )}

          {matchedEmployees.length > 0 && (
            <div>
              <div className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6E6E]">
                Employees
              </div>
              <div className="space-y-0.5">
                {matchedEmployees.map((emp) => (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => runAndClose(`Search ${emp.name}`)}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F4F4F4]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F4F4] text-[#404040]">
                        <User className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium text-[#0D0D0D]">
                          {emp.name}
                        </div>
                        <div className="truncate text-[11px] text-[#6E6E6E]">
                          {emp.designation} · {emp.department} · {emp.id}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedCore.length > 0 && (
            <div>
              <div className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6E6E]">
                Workspace
              </div>
              <div className="space-y-0.5">
                {matchedCore.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => runAndClose(item.prompt)}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F4F4F4]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F4F4] text-[#404040]">
                        <LayoutDashboard className="h-3.5 w-3.5" />
                      </span>
                      <div>
                        <div className="text-[13px] font-medium text-[#0D0D0D]">{item.label}</div>
                        <div className="text-[11px] text-[#6E6E6E]">{item.desc}</div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedPlugins.length > 0 && (
            <div>
              <div className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6E6E]">
                Plugins
              </div>
              <div className="space-y-0.5">
                {matchedPlugins.map((plugin) => (
                  <button
                    key={plugin.id}
                    type="button"
                    onClick={() => runAndClose(plugin.prompt)}
                    className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F4F4F4]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F4F4] text-[#404040]">
                        <Plug className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-medium text-[#0D0D0D]">
                          {plugin.name}
                        </div>
                        <div className="truncate text-[11px] text-[#6E6E6E]">
                          {enabledPlugins[plugin.id] ? 'Enabled' : 'Disabled · Click to enable'}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#9CA3AF]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedHistory.length > 0 && (
            <div>
              <div className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wide text-[#6E6E6E]">
                Recent
              </div>
              <div className="space-y-0.5">
                {matchedHistory.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      onJumpToMessage(h.id)
                      onClose()
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12.5px] text-[#404040] transition-colors hover:bg-[#F4F4F4]"
                  >
                    <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[#6E6E6E]" />
                    <span className="truncate">{h.prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedEmployees.length === 0 &&
            matchedCore.length === 0 &&
            matchedPlugins.length === 0 &&
            matchedHistory.length === 0 && (
              <div className="py-6 text-center text-[13px] text-[#6E6E6E]">
                No exact match found. Press <strong>Enter</strong> to ask Ofc360 directly.
              </div>
            )}
        </div>
      </div>
    </div>
  )
}
