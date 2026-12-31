import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  FileText,
  GitBranch,
  GraduationCap,
  Laptop,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Palette,
  PanelLeft,
  Plane,
  Search,
  Settings,
  ShieldCheck,
  SquarePen,
  Target,
  UserCircle2,
  UserPlus,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ROLE_META, getInitials, useHarchiq } from '../data/harchiqStore'
import type { PluginId } from '../types/hrms'
import BrandLogoMark from './branding/BrandLogoMark'

export interface HistoryItem {
  id: string
  prompt: string
  timestamp: string
}

const WORKSPACE_ITEMS: Array<{
  id: string
  label: string
  prompt: string
  icon: typeof LayoutDashboard
  pluginId?: PluginId
}> = [
  { id: 'dashboard', label: 'Dashboard', prompt: 'Show my dashboard', icon: LayoutDashboard },
  { id: 'directory', label: 'Directory', prompt: 'All employees', icon: Users },
  { id: 'org-tree', label: 'Org Tree', prompt: 'View Org Tree', icon: GitBranch },
  { id: 'payroll', label: 'Payroll', prompt: 'Payroll approvals', icon: Wallet, pluginId: 'payroll' },
  { id: 'leave', label: 'Attendance & Leave', prompt: 'Attendance & leave', icon: CalendarDays, pluginId: 'attendance-leave' },
  { id: 'assets', label: 'Assets & Inventory', prompt: 'Assets & Inventory', icon: Laptop, pluginId: 'assets' },
  { id: 'announcements', label: 'Announcements', prompt: 'Announcements', icon: Megaphone, pluginId: 'announcements' },
  { id: 'analytics', label: 'Analytics & Reports', prompt: 'Analytics', icon: BarChart3, pluginId: 'analytics' },
  { id: 'documents', label: 'Documents & ID', prompt: 'Documents & ID', icon: FileText, pluginId: 'documents' },
  { id: 'recruitment', label: 'Recruitment & Hiring', prompt: 'Recruitment & Hiring', icon: Briefcase, pluginId: 'recruitment' },
  { id: 'performance', label: 'Performance & OKRs', prompt: 'Performance & OKRs', icon: Target, pluginId: 'performance' },
  { id: 'offboarding', label: 'Offboarding & Exits', prompt: 'Offboarding & Exits', icon: LogOut, pluginId: 'offboarding' },
  { id: 'governance', label: 'Governance', prompt: 'Governance', icon: ShieldCheck, pluginId: 'governance' },
  { id: 'shifts', label: 'Shifts & Timesheets', prompt: 'Shifts & Timesheets', icon: CalendarClock, pluginId: 'shifts' },
  { id: 'onboarding', label: 'Onboarding', prompt: 'Onboarding', icon: UserPlus, pluginId: 'onboarding' },
  { id: 'helpdesk', label: 'Helpdesk', prompt: 'Helpdesk', icon: LifeBuoy, pluginId: 'helpdesk' },
  { id: 'travel', label: 'Travel & Expenses', prompt: 'Travel & Expenses', icon: Plane, pluginId: 'travel' },
  { id: 'booking', label: 'Room & Desk Booking', prompt: 'Book room', icon: Building2, pluginId: 'booking' },
  { id: 'lms', label: 'LMS & Skills', prompt: 'LMS & Skills', icon: GraduationCap, pluginId: 'lms' },
  { id: 'field-visits', label: 'Field Visits', prompt: 'Field visits', icon: MapPin, pluginId: 'field-visits' },
  { id: 'canteen', label: 'Canteen & Events', prompt: 'Canteen', icon: UtensilsCrossed, pluginId: 'canteen' },
  { id: 'it-access', label: 'IT & Access', prompt: 'IT access & SSO', icon: ShieldCheck, pluginId: 'it-access' },
]

function PlugCircleIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 22a10 10 0 1 1 8.85-5.35" />
      <path d="M14.5 9.5 17 7" />
      <path d="M10.5 7.5 12 9" />
      <path d="M15 12 16.5 13.5" />
      <path d="M8.5 11.5 12.5 15.5a3 3 0 0 0 4.2-4.2L12.7 7.3a3 3 0 0 0-4.2 4.2Z" />
      <path d="M8.5 15.5a4 4 0 0 0 5.6 5.6l1-1" />
    </svg>
  )
}

interface LeftRailProps {
  activeView: 'home' | 'chat'
  history: HistoryItem[]
  onNewSession: () => void
  onFocusSearch: () => void
  onRunPrompt: (prompt: string) => void
  onJumpToMessage: (messageId: string) => void
  onOpenTrust: () => void
  onOpenGreetingSettings?: () => void
  onOpenBranding?: () => void
  onLogout?: () => void
}

export default function LeftRail({
  activeView,
  history,
  onNewSession,
  onFocusSearch,
  onRunPrompt,
  onJumpToMessage,
  onOpenTrust,
  onOpenGreetingSettings,
  onOpenBranding,
  onLogout,
}: LeftRailProps) {
  const { currentUser, role, enabledPlugins } = useHarchiq()
  const visibleWorkspaceItems = WORKSPACE_ITEMS.filter(
    (item) => !item.pluginId || enabledPlugins[item.pluginId]
  )
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState<string | null>(null)
  const profileRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false)
        setMobileMenuOpen(false)
      }
    }
    const onClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('mousedown', onClickOutside)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('mousedown', onClickOutside)
    }
  }, [])

  const handleWorkspaceClick = (id: string, prompt: string) => {
    setActiveNav(id)
    onRunPrompt(prompt)
    setMobileMenuOpen(false)
  }

  const handleNew = () => {
    setActiveNav(null)
    onNewSession()
    setMobileMenuOpen(false)
  }

  const renderSidebarContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed

    return (
      <div className="flex h-full flex-col bg-[#F9F9F8]">
        {/* Brand Header */}
        <div
          className={`flex h-14 shrink-0 items-center px-2 ${
            isCollapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!isCollapsed && (
            <button
              type="button"
              onClick={handleNew}
              className="flex items-center gap-1.5 rounded-lg px-1 py-1 text-left transition-opacity hover:opacity-80"
            >
              <BrandLogoMark size={24} />
              <span className="text-[13.5px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Ofc360
              </span>
            </button>
          )}

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E6E6E] transition-colors hover:bg-[#EFEFEE] hover:text-[#0D0D0D]"
              aria-label="Close sidebar"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          ) : isCollapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="group relative flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[#EFEFEE]"
            >
              <span className="flex h-7 w-7 items-center justify-center transition-opacity duration-150 group-hover:opacity-0">
                <BrandLogoMark size={26} />
              </span>
              <PanelLeft
                className="pointer-events-none absolute h-[18px] w-[18px] text-[#525252] opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                strokeWidth={1.75}
              />
            </button>
          ) : (
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => {
                  onFocusSearch()
                  setMobileMenuOpen(false)
                }}
                title="Search (⌘K)"
                aria-label="Search"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E6E6E] transition-colors hover:bg-[#EFEFEE] hover:text-[#0D0D0D]"
              >
                <Search className="h-[17px] w-[17px]" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E6E6E] transition-colors hover:bg-[#EFEFEE] hover:text-[#0D0D0D]"
              >
                <PanelLeft className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </div>

        {/* Unified Navigation List */}
        <div className="harchiq-scroll flex-1 overflow-y-auto px-2.5 pt-1">
          <nav className="space-y-0.5" aria-label="Sidebar navigation">
            <button
              type="button"
              onClick={handleNew}
              title="New Chat"
              className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors ${
                activeView === 'home' && !activeNav
                  ? 'bg-[#EFEFEE] text-[#0D0D0D]'
                  : 'text-[#2F2F2F] hover:bg-[#EFEFEE] hover:text-[#0D0D0D]'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
            >
              <SquarePen className="h-[16px] w-[16px] shrink-0 text-[#525252]" strokeWidth={1.75} />
              {!isCollapsed && <span>New chat</span>}
            </button>

            {visibleWorkspaceItems.map((item) => {
              const Icon = item.icon
              const isActive = activeNav === item.id && activeView === 'chat'
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleWorkspaceClick(item.id, item.prompt)}
                  title={item.label}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                    isActive
                      ? 'bg-[#EFEFEE] font-medium text-[#0D0D0D]'
                      : 'font-normal text-[#3F3F3F] hover:bg-[#EFEFEE] hover:text-[#0D0D0D]'
                  } ${isCollapsed ? 'justify-center px-0' : ''}`}
                >
                  <Icon
                    className={`h-[16px] w-[16px] shrink-0 ${
                      isActive ? 'text-[#0D0D0D]' : 'text-[#6E6E6E]'
                    }`}
                    strokeWidth={1.7}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              )
            })}

            <button
              type="button"
              onClick={() => handleWorkspaceClick('plugins', 'Plugins')}
              title="Plugins"
              className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] transition-colors ${
                activeNav === 'plugins' && activeView === 'chat'
                  ? 'bg-[#EFEFEE] font-medium text-[#0D0D0D]'
                  : 'font-normal text-[#3F3F3F] hover:bg-[#EFEFEE] hover:text-[#0D0D0D]'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
            >
              <PlugCircleIcon
                className={`h-[16px] w-[16px] shrink-0 ${
                  activeNav === 'plugins' && activeView === 'chat' ? 'text-[#0D0D0D]' : 'text-[#6E6E6E]'
                }`}
              />
              {!isCollapsed && <span className="truncate">Plugins</span>}
            </button>
          </nav>

          {/* Recent Session History */}
          {!isCollapsed && history.length > 0 && (
            <div className="mt-6">
              <div className="mb-1.5 px-2.5 text-[11px] font-medium text-[#8E8E8E]">
                Recent
              </div>
              <div className="space-y-0.5">
                {history
                  .slice()
                  .reverse()
                  .slice(0, 8)
                  .map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onJumpToMessage(item.id)
                        setMobileMenuOpen(false)
                      }}
                      className="flex w-full items-center rounded-xl px-2.5 py-1.5 text-left text-[12px] text-[#525252] transition-colors hover:bg-[#EFEFEE] hover:text-[#0D0D0D]"
                    >
                      <span className="truncate">{item.prompt}</span>
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Profile & Menu Popover */}
        <div ref={profileRef} className="relative border-t border-[#EAEAE8] p-2.5">
          {profileMenuOpen && (
            <div
              className={`absolute bottom-[calc(100%+8px)] z-50 w-[236px] animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-white p-1.5 shadow-[0_10px_36px_rgba(0,0,0,0.09)] ${
                isCollapsed ? 'bottom-2 left-[52px]' : 'left-2.5'
              }`}
            >
              {/* Top Profile Header Row */}
              <button
                type="button"
                onClick={() => {
                  onRunPrompt(`Search ${currentUser.id}`)
                  setProfileMenuOpen(false)
                  setMobileMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F4F4F4]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#171717] text-[11px] font-semibold text-white">
                  {getInitials(currentUser.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium leading-tight text-[#0D0D0D]">
                    {currentUser.name}
                  </div>
                  <div className="truncate text-[11px] leading-tight text-[#8E8E8E]">
                    {ROLE_META[role].label}
                  </div>
                </div>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#8E8E8E]" />
              </button>

              <div className="my-1.5 border-t border-[#EDEDED]" />

              {/* Core Profile Actions */}
              <button
                type="button"
                onClick={() => {
                  onRunPrompt(`Search ${currentUser.id}`)
                  setProfileMenuOpen(false)
                  setMobileMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
              >
                <UserCircle2 className="h-[16px] w-[16px] text-[#2F2F2F]" strokeWidth={1.7} />
                <span>Profile</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onOpenGreetingSettings) onOpenGreetingSettings()
                  else onRunPrompt('greeting settings')
                  setProfileMenuOpen(false)
                  setMobileMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
              >
                <Settings className="h-[16px] w-[16px] text-[#2F2F2F]" strokeWidth={1.7} />
                <span>Greeting & Language</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenTrust()
                  setProfileMenuOpen(false)
                  setMobileMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
              >
                <ShieldCheck className="h-[16px] w-[16px] text-[#2F2F2F]" strokeWidth={1.7} />
                <span>Security & Terms</span>
              </button>

              <div className="my-1.5 border-t border-[#EDEDED]" />

              {/* Help & Log out */}
              <button
                type="button"
                onClick={() => {
                  onRunPrompt('help')
                  setProfileMenuOpen(false)
                  setMobileMenuOpen(false)
                }}
                className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
              >
                <span className="flex items-center gap-2.5">
                  <LifeBuoy className="h-[16px] w-[16px] text-[#2F2F2F]" strokeWidth={1.7} />
                  <span>Help</span>
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-[#8E8E8E]" />
              </button>

              {onOpenBranding && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenBranding()
                    setProfileMenuOpen(false)
                    setMobileMenuOpen(false)
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[13px] text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
                >
                  <span className="flex items-center gap-2.5">
                    <Palette className="h-[16px] w-[16px] text-[#2F2F2F]" strokeWidth={1.7} />
                    <span>Appearance & Branding</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-[#8E8E8E]" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (onLogout) onLogout()
                  else onNewSession()
                  setProfileMenuOpen(false)
                  setMobileMenuOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
              >
                <LogOut className="h-[16px] w-[16px] text-[#2F2F2F]" strokeWidth={1.7} />
                <span>Log out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setProfileMenuOpen((v) => !v)}
            title={`${currentUser.name} · ${ROLE_META[role].label}`}
            className={`flex w-full items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors hover:bg-[#EFEFEE] ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#171717] text-[11px] font-semibold text-white">
              {getInitials(currentUser.name)}
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] font-medium leading-tight text-[#0D0D0D]">
                  {currentUser.name}
                </div>
                <div className="truncate text-[11px] leading-tight text-[#6E6E6E]">
                  {ROLE_META[role].label}
                </div>
              </div>
            )}
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Mobile Sticky Top Bar */}
      <div className="fixed inset-x-0 top-0 z-30 flex h-[calc(56px+env(safe-area-inset-top))] items-center justify-between border-b border-[#EDEDED] bg-white/95 px-2 pt-[env(safe-area-inset-top)] backdrop-blur-md md:hidden">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" strokeWidth={1.75} />
        </button>

        <button
          type="button"
          onClick={handleNew}
          className="flex items-center gap-2 rounded-lg px-2 py-1"
        >
          <BrandLogoMark size={26} />
          <span className="text-[14.5px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
            Ofc360
          </span>
        </button>

        <button
          type="button"
          onClick={handleNew}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
          aria-label="New chat"
          title="New chat"
        >
          <SquarePen className="h-[19px] w-[19px]" strokeWidth={1.75} />
        </button>
      </div>

      {/* Mobile slide-over drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[1px] md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="h-dvh w-[min(280px,84vw)] border-r border-[#EAEAE8] bg-[#F9F9F8] pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Desktop Collapsible Ofc360 Sidebar */}
      <aside
        className={`relative z-30 hidden h-full shrink-0 border-r border-[#EAEAE8] bg-[#F9F9F8] transition-[width] duration-200 ease-out md:block ${
          collapsed ? 'w-[52px]' : 'w-[176px]'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>
    </>
  )
}
