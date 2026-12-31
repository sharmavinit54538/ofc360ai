import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Mic,
  Search,
  UserPlus,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ChatComposer from './components/ChatComposer'
import GreetingHeader from './components/greeting/GreetingHeader'
import GreetingSettingsModal from './components/greeting/GreetingSettingsModal'
import BrandingThemeModal from './components/branding/BrandingThemeModal'
import LeftRail, { type HistoryItem } from './components/LeftRail'
import SearchModal from './components/SearchModal'
import AuthFlowPage, { type AuthMode } from './components/auth/AuthFlowPage'
import CompanySetupWizard from './components/auth/CompanySetupWizard'
import {
  clearSession,
  loadCompanySetup,
  loadSession,
  type AuthSession,
} from './lib/authStore'
import {
  isAuthPath,
  navigateTo,
  resolveCurrentPath,
  ROUTE_TITLES,
  type CanonicalPath,
} from './lib/router'
import AboutPage from './components/marketing/AboutPage'
import HomePage from './components/marketing/HomePage'
import PricingPage from './components/marketing/PricingPage'
import ServicesPage from './components/marketing/ServicesPage'
import SiteFooter from './components/marketing/SiteFooter'
import SiteNavbar, { type SiteRoute } from './components/marketing/SiteNavbar'
import TrustCenterModal from './components/trust/TrustCenterModal'
import VoiceModeOverlay from './components/VoiceModeOverlay'
import AccessRestrictedCard from './components/widgets/AccessRestrictedCard'
import AddEmployeeForm from './components/widgets/AddEmployeeForm'
import CelebrationsCard from './components/widgets/CelebrationsCard'
import DirectoryTable from './components/widgets/DirectoryTable'
import EmployeeProfileCard from './components/widgets/EmployeeProfileCard'
import ITAccessCard from './components/widgets/ITAccessCard'
import OrbitalOrgTree from './components/widgets/OrbitalOrgTree'
import PluginsManagerCard, { PLUGIN_CATALOG } from './components/widgets/PluginsManagerCard'
import PayrollSuiteCard from './components/widgets/payroll/PayrollSuiteCard'
import RoleDashboard from './components/widgets/RoleDashboard'
import SmartAttendanceCard from './components/widgets/SmartAttendanceCard'
import TrustSummaryCard from './components/widgets/TrustSummaryCard'
import AnnouncementsCard from './components/widgets/announcements/AnnouncementsCard'
import AnalyticsSuiteCard from './components/widgets/analytics/AnalyticsSuiteCard'
import AssetManagementCard from './components/widgets/assets/AssetManagementCard'
import AddAssetForm from './components/widgets/assets/AddAssetForm'
import DocumentsSuiteCard from './components/widgets/documents/DocumentsSuiteCard'
import GovernanceSuiteCard from './components/widgets/governance/GovernanceSuiteCard'
import HelpdeskSuiteCard from './components/widgets/helpdesk/HelpdeskSuiteCard'
import LeaveSuiteCard from './components/widgets/leave/LeaveSuiteCard'
import OffboardingSuiteCard from './components/widgets/offboarding/OffboardingSuiteCard'
import OnboardingSuiteCard from './components/widgets/onboarding/OnboardingSuiteCard'
import PerformanceSuiteCard from './components/widgets/performance/PerformanceSuiteCard'
import BreakStatusCard from './components/widgets/shifts/BreakStatusCard'
import ShiftTimesheetCard from './components/widgets/shifts/ShiftTimesheetCard'
import TravelExpenseCard from './components/widgets/travel/TravelExpenseCard'
import WorkplaceBookingCard from './components/widgets/workplace/WorkplaceBookingCard'
import LmsSkillsCard from './components/widgets/lms/LmsSkillsCard'
import FieldVisitsCard from './components/widgets/field/FieldVisitsCard'
import CanteenEventsCard from './components/widgets/canteen/CanteenEventsCard'
import RecruitmentSuiteCard from './components/widgets/recruitment/RecruitmentSuiteCard'
import { HarchiqProvider, useHarchiq } from './data/harchiqStore'
import { resolveSmartGreeting } from './lib/greetingEngine'
import { routePrompt } from './lib/intentRouter'
import { buildSpokenReply, type VoiceLang } from './lib/spokenReplies'
import type { ChatMessage, IntentType, PluginId, TrustTabId, UserRole } from './types/hrms'

function ThoughtTrace({ thought }: { thought: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mb-1.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[11px] font-medium text-[#6E6E6E] transition-colors hover:bg-[#F4F4F4] hover:text-[#0D0D0D]"
      >
        {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        <span>{thought}</span>
      </button>
      {open && (
        <div className="mt-1 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3 py-2 text-[11px] leading-relaxed text-[#6E6E6E]">
          Parsed English/Hinglish intent locally, verified RBAC access policy, and hydrated the
          widget directly from Ofc360’s live in-memory state.
        </div>
      )}
    </div>
  )
}

const INTENT_LABELS: Record<IntentType, string> = {
  dashboard: 'Dashboard',
  'add-employee': 'Add Employee',
  'search-employee': 'Employee Profile',
  'org-tree': 'Org Tree',
  payroll: 'Payroll',
  'attendance-leave': 'Attendance & Leave',
  'smart-attendance': 'Smart Attendance',
  'trust-center': 'Security & Trust',
  assets: 'Assets & Inventory',
  announcements: 'Announcements',
  analytics: 'Analytics & AI Insights',
  documents: 'Documents & ID',
  recruitment: 'Recruitment & Hiring',
  performance: 'Performance & OKRs',
  plugins: 'Plugins',
  celebrations: 'Celebrations',
  'greeting-settings': 'Greeting & Language',
  offboarding: 'Offboarding & Exits',
  governance: 'Governance & Ethics',
  shifts: 'Shifts & Timesheets',
  'break-status': 'Live Break Status',
  onboarding: 'Onboarding',
  helpdesk: 'Helpdesk',
  travel: 'Travel & Expenses',
  booking: 'Room & Desk Booking',
  lms: 'LMS & Skill Matrix',
  'field-visits': 'Field Visits',
  canteen: 'Canteen & Events',
  branding: 'Appearance & Branding',
  directory: 'Directory',
  'it-access': 'IT & Access',
  help: 'Commands',
  fallback: 'Suggestions',
}

function AskHarchiqWorkspace({ onLogout }: { onLogout: () => void }) {
  const {
    role,
    setRole,
    currentUser,
    employees,
    leaveRequests,
    payrollInputs,
    accessRequests,
    assets,
    assetRequests,
    maintenanceTickets,
    announcements,
    announcementReceipts,
    jobRequisitions,
    performanceReviews,
    greetingPrefs,
    officeOccasions,
    orgBannerNote,
    enabledPlugins,
    setPluginEnabled,
  } = useHarchiq()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [voiceOpen, setVoiceOpen] = useState(false)
  const [trustOpen, setTrustOpen] = useState(false)
  const [trustTab, setTrustTab] = useState<TrustTabId>('security')
  const [greetingModalOpen, setGreetingModalOpen] = useState(false)
  const [brandingModalOpen, setBrandingModalOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
  const voiceLang: VoiceLang = greetingPrefs.language === 'hi-IN' ? 'hi-IN' : 'en-IN'

  const smartGreeting = useMemo(
    () =>
      resolveSmartGreeting({
        role,
        currentUser,
        employees,
        prefs: greetingPrefs,
        occasions: officeOccasions,
        orgBannerNote,
        leaveRequests,
        pendingAccessCount: accessRequests.filter((a) => a.status === 'Pending').length,
        pendingPayrollCount: payrollInputs.filter((p) => p.status === 'Pending').length,
        pendingReviews: performanceReviews,
      }),
    [
      role,
      currentUser,
      employees,
      greetingPrefs,
      officeOccasions,
      orgBannerNote,
      leaveRequests,
      accessRequests,
      payrollInputs,
      performanceReviews,
    ]
  )

  const inputRef = useRef<HTMLTextAreaElement | null>(null)
  const streamEndRef = useRef<HTMLDivElement | null>(null)
  const msgRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  const isHome = messages.length === 0

  const history: HistoryItem[] = useMemo(
    () =>
      messages
        .filter((m) => m.sender === 'user')
        .map((m) => ({ id: m.id, prompt: m.text, timestamp: m.timestamp })),
    [messages]
  )

  // Global keyboard shortcut: Cmd/Ctrl + K focuses composer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  // Auto-scroll to newest message
  useEffect(() => {
    if (messages.length > 0) {
      streamEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
    }
  }, [messages.length])

  const sendPrompt = useCallback(
    (rawText: string, overrideRole?: UserRole, source: 'text' | 'voice' = 'text') => {
      const prompt = rawText.trim()
      if (!prompt) return null
      const activeRole = overrideRole ?? role
      const nowStr = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        sender: 'user',
        text: prompt,
        timestamp: nowStr,
        source,
      }

      const result = routePrompt(prompt, activeRole, employees)
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        sender: 'assistant',
        text: result.reply,
        timestamp: nowStr,
        source,
        intent: result.intent,
        initialTab: result.initialTab,
        trustTab: result.trustTab,
        assetTab: result.assetTab,
        announcementTab: result.announcementTab,
        announcementFilter: result.announcementFilter,
        analyticsTab: result.analyticsTab,
        analyticsQuery: result.analyticsQuery,
        payrollTab: result.payrollTab,
        payrollSubTab: result.payrollSubTab,
        documentTab: result.documentTab,
        documentSubView: result.documentSubView,
        preselectedDocType: result.preselectedDocType,
        recruitmentTab: result.recruitmentTab,
        recruitmentOpenCreate: result.recruitmentOpenCreate,
        performanceTab: result.performanceTab,
        performanceScope: result.performanceScope,
        offboardingTab: result.offboardingTab,
        governanceTab: result.governanceTab,
        leaveTab: result.leaveTab,
        shiftTab: result.shiftTab,
        onboardingTab: result.onboardingTab,
        helpdeskTab: result.helpdeskTab,
        travelTab: result.travelTab,
        bookingTab: result.bookingTab,
        lmsTab: result.lmsTab,
        fieldVisitsTab: result.fieldVisitsTab,
        canteenTab: result.canteenTab,
        pocsoNote: result.pocsoNote,
        preselectedEmployeeId: result.preselectedEmployeeId,
        openAddAssetModal: result.openAddAssetModal,
        query: result.query,
        matchedEmployeeId: result.matchedEmployeeId,
        matchedEmployeeIds: result.matchedEmployeeIds,
        followUps: result.followUps,
        isAccessRestricted: result.isAccessRestricted,
        restrictedFeature: result.restrictedFeature,
        restrictedRequiredRoles: result.restrictedRequiredRoles,
      }

      setMessages((prev) => [...prev, userMsg, assistantMsg])
      if (source === 'text') {
        setInput('')
        requestAnimationFrame(() => inputRef.current?.focus())
      }
      return result
    },
    [role, employees]
  )

  const handleVoiceUtterance = useCallback(
    (transcript: string): string => {
      const result = sendPrompt(transcript, undefined, 'voice')
      if (!result) return 'I didn’t catch that. Please try again.'
      return buildSpokenReply(
        result.intent,
        {
          employees,
          leaveRequests,
          payrollInputs,
          accessRequests,
          assets,
          assetRequests,
          maintenanceTickets,
          announcements,
          announcementReceipts,
          jobRequisitions,
          currentUser,
          query: result.query,
          matchedEmployeeId: result.matchedEmployeeId,
          matchedEmployeeIds: result.matchedEmployeeIds,
          isAccessRestricted: result.isAccessRestricted,
          restrictedFeature: result.restrictedFeature,
        },
        role,
        voiceLang
      )
    },
    [sendPrompt, employees, leaveRequests, payrollInputs, accessRequests, assets, assetRequests, maintenanceTickets, announcements, announcementReceipts, jobRequisitions, currentUser, role, voiceLang]
  )

  const handleNewSession = useCallback(() => {
    setMessages([])
    setInput('')
    setTimeout(() => inputRef.current?.focus(), 40)
  }, [])

  const handleFocusSearch = useCallback(() => {
    setSearchOpen(true)
  }, [])

  const handleJumpToMessage = useCallback((id: string) => {
    const el = msgRefs.current.get(id)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])

  const handleRoleSwitch = useCallback(
    (newRole: UserRole) => {
      setRole(newRole)
      if (messages.length > 0) {
        sendPrompt('Show my dashboard', newRole)
      }
    },
    [setRole, messages.length, sendPrompt]
  )

  const renderWidget = (msg: ChatMessage) => {
    if (msg.isAccessRestricted && msg.restrictedFeature) {
      return (
        <AccessRestrictedCard
          feature={msg.restrictedFeature}
          requiredRoles={msg.restrictedRequiredRoles ?? ['hr-admin']}
          onSwitchRole={handleRoleSwitch}
        />
      )
    }

    const pluginIdSet = new Set<PluginId>([
      'payroll',
      'assets',
      'analytics',
      'documents',
      'recruitment',
      'performance',
      'offboarding',
      'governance',
      'shifts',
      'onboarding',
      'helpdesk',
      'travel',
      'booking',
      'lms',
      'field-visits',
      'canteen',
      'attendance-leave',
      'announcements',
      'it-access',
    ])
    if (msg.intent && pluginIdSet.has(msg.intent as PluginId)) {
      const pid = msg.intent as PluginId
      if (!enabledPlugins[pid]) {
        const meta = PLUGIN_CATALOG.find((p) => p.id === pid)
        return (
          <div className="animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
            <div className="text-[14px] font-semibold text-[#0D0D0D]">
              {meta?.name ?? pid} is currently disabled
            </div>
            <p className="mt-1 text-[12.5px] text-[#6E6E6E]">
              Enable this plugin to access it in the sidebar, quick menu, and chat stream.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(role === 'hr-admin' || role === 'executive' || role === 'it-admin') && (
                <button
                  type="button"
                  onClick={() => setPluginEnabled(pid, true)}
                  className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white"
                >
                  Enable {meta?.name ?? pid}
                </button>
              )}
              <button
                type="button"
                onClick={() => sendPrompt('Apps & Plugins')}
                className="rounded-full border border-[#E5E5E5] bg-white px-4 py-1.5 text-[12px] font-medium text-[#0D0D0D]"
              >
                Manage Plugins
              </button>
            </div>
          </div>
        )
      }
    }

    switch (msg.intent) {
      case 'dashboard':
        return <RoleDashboard onRunPrompt={(p) => sendPrompt(p)} />
      case 'add-employee':
        return <AddEmployeeForm onRunPrompt={(p) => sendPrompt(p)} />
      case 'search-employee':
        return (
          <EmployeeProfileCard
            employeeId={msg.matchedEmployeeId}
            employeeIds={msg.matchedEmployeeIds}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'org-tree':
        return <OrbitalOrgTree onRunPrompt={(p) => sendPrompt(p)} />
      case 'payroll':
        return (
          <PayrollSuiteCard
            initialTab={msg.payrollTab}
            initialSubTab={msg.payrollSubTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'attendance-leave':
        return <LeaveSuiteCard initialTab={msg.leaveTab} />
      case 'smart-attendance':
        return (
          <SmartAttendanceCard
            initialTab={msg.initialTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'trust-center':
        return (
          <TrustSummaryCard
            onOpenTrust={(tab) => {
              setTrustTab(tab)
              setTrustOpen(true)
            }}
          />
        )
      case 'assets':
        if (msg.openAddAssetModal) {
          return <AddAssetForm onRunPrompt={(p) => sendPrompt(p)} />
        }
        return (
          <AssetManagementCard
            initialTab={msg.assetTab}
            openAddModal={msg.openAddAssetModal}
            preselectedEmployeeId={msg.preselectedEmployeeId}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'announcements':
        return (
          <AnnouncementsCard
            initialTab={msg.announcementTab}
            initialFilter={msg.announcementFilter}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'analytics':
        return (
          <AnalyticsSuiteCard
            initialTab={msg.analyticsTab}
            initialQuery={msg.analyticsQuery}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'documents':
        return (
          <DocumentsSuiteCard
            initialTab={msg.documentTab}
            initialSubView={msg.documentSubView}
            preselectedDocType={msg.preselectedDocType}
            preselectedEmployeeId={msg.preselectedEmployeeId}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'recruitment':
        return (
          <RecruitmentSuiteCard
            initialTab={msg.recruitmentTab}
            openCreateInitially={msg.recruitmentOpenCreate}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'performance':
        return (
          <PerformanceSuiteCard
            initialTab={msg.performanceTab}
            initialScope={msg.performanceScope}
            preselectedEmployeeId={msg.preselectedEmployeeId}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'plugins':
        return <PluginsManagerCard onRunPrompt={(p) => sendPrompt(p)} />
      case 'celebrations':
        return <CelebrationsCard onRunPrompt={(p) => sendPrompt(p)} />
      case 'greeting-settings':
        return (
          <button
            type="button"
            onClick={() => setGreetingModalOpen(true)}
            className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12.5px] font-medium text-white"
          >
            Open Greeting & Language Settings
          </button>
        )
      case 'offboarding':
        return (
          <OffboardingSuiteCard
            initialTab={msg.offboardingTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'governance':
        return (
          <GovernanceSuiteCard
            initialTab={msg.governanceTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'shifts':
        return <ShiftTimesheetCard initialTab={msg.shiftTab} />
      case 'break-status':
        return <BreakStatusCard query={msg.query} />
      case 'onboarding':
        return (
          <OnboardingSuiteCard
            initialTab={msg.onboardingTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'helpdesk':
        return (
          <HelpdeskSuiteCard
            initialTab={msg.helpdeskTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'travel':
        return (
          <TravelExpenseCard
            initialTab={msg.travelTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'booking':
        return <WorkplaceBookingCard initialTab={msg.bookingTab} />
      case 'lms':
        return (
          <LmsSkillsCard
            initialTab={msg.lmsTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'field-visits':
        return (
          <FieldVisitsCard
            initialTab={msg.fieldVisitsTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'canteen':
        return (
          <CanteenEventsCard
            initialTab={msg.canteenTab}
            onRunPrompt={(p) => sendPrompt(p)}
          />
        )
      case 'branding':
        return (
          <button
            type="button"
            onClick={() => setBrandingModalOpen(true)}
            className="rounded-full bg-[#1A63DB] px-4 py-2 text-[12.5px] font-medium text-white"
          >
            Open Appearance & Branding Settings
          </button>
        )
      case 'directory':
        return <DirectoryTable onRunPrompt={(p) => sendPrompt(p)} />
      case 'it-access':
        return <ITAccessCard />
      case 'help':
        return (
          <div className="animate-harchiq-rise grid grid-cols-1 gap-2 sm:grid-cols-2">
            {[
              { title: 'Dashboard', eg: '“Show my dashboard” / “mera deshbor”' },
              { title: 'Add Employee', eg: '“Add a new employee” / “naya emp”' },
              { title: 'Search Profile', eg: '“Search Priya” / “Rohit dikhao”' },
              { title: '3D Org Tree', eg: '“View Org Tree” / “hierarchy”' },
              { title: 'Payroll', eg: '“Payroll approvals” / “salary”' },
              { title: 'Leave & Attendance', eg: '“Apply leave” / “chutti”' },
            ].map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => sendPrompt(item.title)}
                className="rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-left transition-colors hover:border-[#171717]"
              >
                <div className="text-[13px] font-medium text-[#0D0D0D]">{item.title}</div>
                <div className="mt-0.5 text-[11px] text-[#6E6E6E]">{item.eg}</div>
              </button>
            ))}
          </div>
        )
      case 'fallback':
      default:
        return null
    }
  }

  return (
    <div className="flex h-dvh w-screen overflow-x-clip overflow-y-hidden bg-white text-[#0D0D0D]">
      <LeftRail
        activeView={isHome ? 'home' : 'chat'}
        history={history}
        onNewSession={handleNewSession}
        onFocusSearch={handleFocusSearch}
        onRunPrompt={(p) => sendPrompt(p)}
        onJumpToMessage={handleJumpToMessage}
        onOpenTrust={() => {
          setTrustTab('security')
          setTrustOpen(true)
        }}
        onOpenGreetingSettings={() => setGreetingModalOpen(true)}
        onOpenBranding={() => setBrandingModalOpen(true)}
        onLogout={onLogout}
      />

      {/* Main Pure-White Workspace */}
      <main className="relative flex min-w-0 flex-1 flex-col bg-white pt-[calc(56px+env(safe-area-inset-top))] md:pt-0">
        {/* Home / Empty State */}
        {isHome ? (
          <div className="flex flex-1 flex-col items-center justify-center px-3 pb-[calc(48px+env(safe-area-inset-bottom))] sm:px-6 sm:pb-16">
            <GreetingHeader
              headline={smartGreeting.headline}
              contextLine={smartGreeting.contextLine}
            />

            <ChatComposer
              value={input}
              onChange={setInput}
              onSubmit={(p) => sendPrompt(p)}
              onOpenVoiceMode={() => setVoiceOpen(true)}
              voiceLang={voiceLang}
              inputRef={inputRef}
            />

            {/* 3 Smart Dynamic Starter Links aligned with input text inside pill */}
            <div className="mt-5 w-full max-w-[720px] pl-4 sm:mt-6 sm:pl-12">
              <div className="flex flex-col items-start gap-1">
                {smartGreeting.starters.map((item) => {
                  const Icon =
                    item.kind === 'add'
                      ? UserPlus
                      : item.kind === 'search'
                      ? Search
                      : LayoutDashboard
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => sendPrompt(item.prompt)}
                      className="group inline-flex min-h-[44px] items-center gap-3 rounded-xl px-2 text-[13.5px] font-normal text-[#6E6E6E] transition-colors hover:text-[#0D0D0D] sm:min-h-[36px] sm:text-[13px]"
                    >
                      <Icon
                        className="h-[15px] w-[15px] text-[#8E8E8E] transition-colors group-hover:text-[#0D0D0D]"
                        strokeWidth={1.75}
                      />
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Active Conversation Stream */
          <>
            <div className="harchiq-scroll flex-1 overflow-y-auto px-4 pb-6 pt-4 sm:px-6 sm:pt-6 lg:px-8">
              <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 sm:gap-7">
                {messages.map((msg) => {
                  if (msg.sender === 'user') {
                    return (
                      <div
                        key={msg.id}
                        ref={(el) => {
                          if (el) msgRefs.current.set(msg.id, el)
                          else msgRefs.current.delete(msg.id)
                        }}
                        className="flex justify-end"
                      >
                        <div className="inline-flex max-w-[88%] items-center gap-2 break-words rounded-3xl bg-[#F4F4F4] px-4 py-2.5 text-[14px] leading-relaxed text-[#0D0D0D] sm:max-w-[75%]">
                          {msg.source === 'voice' && (
                            <Mic
                              className="h-3.5 w-3.5 shrink-0 text-[#6E6E6E]"
                              strokeWidth={1.85}
                              aria-label="Voice prompt"
                            />
                          )}
                          <span>{msg.text}</span>
                        </div>
                      </div>
                    )
                  }

                  return (
                    <div key={msg.id} className="flex flex-col items-start">
                      <div className="w-full">
                        {msg.thought && <ThoughtTrace thought={msg.thought} />}
                        {msg.text && (
                          <p className="mb-3 text-[14px] leading-relaxed text-[#0D0D0D]">
                            {msg.text}
                          </p>
                        )}

                        {renderWidget(msg)}
                      </div>
                    </div>
                  )
                })}
                <div ref={streamEndRef} />
              </div>
            </div>

            {/* Bottom-Docked Composer (never overlaps forms, tables, or charts) */}
            <div className="shrink-0 bg-white px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-2.5 sm:px-6 sm:pb-4 lg:px-8">
              <ChatComposer
                value={input}
                onChange={setInput}
                onSubmit={(p) => sendPrompt(p)}
                onOpenVoiceMode={() => setVoiceOpen(true)}
                voiceLang={voiceLang}
                inputRef={inputRef}
                compact
              />
            </div>
          </>
        )}
      </main>

      {/* Full-Screen Real-Time Voice Mode Overlay */}
      {(() => {
        const latestAssistant = [...messages]
          .reverse()
          .find((m) => m.sender === 'assistant')
        const widget = latestAssistant ? renderWidget(latestAssistant) : null
        const label = latestAssistant
          ? latestAssistant.isAccessRestricted
            ? 'Access Restricted'
            : latestAssistant.intent
            ? INTENT_LABELS[latestAssistant.intent]
            : undefined
          : undefined

        return (
          <VoiceModeOverlay
            open={voiceOpen}
            lang={voiceLang}
            onClose={() => setVoiceOpen(false)}
            onOpenInChat={() => setVoiceOpen(false)}
            onVoiceUtterance={handleVoiceUtterance}
            latestWidget={widget}
            latestWidgetLabel={label}
          />
        )
      })()}

      {/* Full-Screen Security & Trust Center */}
      <TrustCenterModal
        open={trustOpen}
        activeTab={trustTab}
        onTabChange={setTrustTab}
        onClose={() => setTrustOpen(false)}
      />

      {/* Personal Greeting & Language Settings */}
      <GreetingSettingsModal
        open={greetingModalOpen}
        onClose={() => setGreetingModalOpen(false)}
      />
      <BrandingThemeModal
        open={brandingModalOpen}
        onClose={() => setBrandingModalOpen(false)}
      />
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onRunPrompt={(p) => sendPrompt(p)}
        onJumpToMessage={handleJumpToMessage}
        history={history}
      />
    </div>
  )
}

export function App() {
  const [currentPath, setCurrentPath] = useState<CanonicalPath>(() => {
    const { path, needsReplace } = resolveCurrentPath()
    if (needsReplace && path !== '/404') {
      navigateTo(path, { replace: true })
    }
    return path
  })
  const [session, setSession] = useState<AuthSession | null>(() => loadSession())
  const [needsSetup, setNeedsSetup] = useState<boolean>(() => {
    const s = loadSession()
    if (!s) return false
    return !loadCompanySetup()
  })

  // Sync browser Back / Forward and legacy hash changes
  useEffect(() => {
    const sync = () => {
      const { path, needsReplace } = resolveCurrentPath()
      if (needsReplace && path !== '/404') {
        navigateTo(path, { replace: true })
      }
      setCurrentPath(path)
    }
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  // Enforce route guards & keep URL + document.title strictly synchronized
  useEffect(() => {
    let target: CanonicalPath = currentPath

    if (!session && (currentPath === '/app' || currentPath === '/setup')) {
      target = '/login'
    } else if (session && needsSetup && (currentPath === '/app' || isAuthPath(currentPath))) {
      target = '/setup'
    } else if (session && !needsSetup && (currentPath === '/setup' || isAuthPath(currentPath))) {
      target = '/app'
    }

    if (target !== currentPath) {
      navigateTo(target, { replace: true })
      setCurrentPath(target)
      return
    }

    if (typeof document !== 'undefined') {
      document.title = ROUTE_TITLES[currentPath]
    }
  }, [currentPath, session, needsSetup])

  const go = useCallback((path: CanonicalPath, options?: { replace?: boolean }) => {
    navigateTo(path, options)
    setCurrentPath(path)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [])

  const navigate = useCallback(
    (next: SiteRoute) => {
      if (next === 'app') {
        if (!session) {
          go('/login')
          return
        }
        go(needsSetup ? '/setup' : '/app')
        return
      }
      go(next === 'home' ? '/home' : (`/${next}` as CanonicalPath))
    },
    [go, session, needsSetup]
  )

  const handleAuthenticated = useCallback(
    (nextSession: AuthSession) => {
      setSession(nextSession)
      const pendingSetup = !loadCompanySetup()
      setNeedsSetup(pendingSetup)
      go(pendingSetup ? '/setup' : '/app', { replace: true })
    },
    [go]
  )

  const handleLogout = useCallback(() => {
    clearSession()
    setSession(null)
    setNeedsSetup(false)
    go('/login', { replace: true })
  }, [go])

  const handleAuthModeChange = useCallback(
    (mode: AuthMode) => {
      go(`/${mode}` as CanonicalPath)
    },
    [go]
  )

  // Protected: Company Setup Wizard
  if (session && currentPath === '/setup') {
    return (
      <HarchiqProvider>
        <CompanySetupWizard
          session={session}
          onComplete={() => {
            setNeedsSetup(false)
            go('/app', { replace: true })
          }}
        />
      </HarchiqProvider>
    )
  }

  // Protected: Main Workspace
  if (session && currentPath === '/app') {
    return (
      <HarchiqProvider>
        <AskHarchiqWorkspace onLogout={handleLogout} />
      </HarchiqProvider>
    )
  }

  // Auth Pages
  if (isAuthPath(currentPath)) {
    const mode = currentPath.slice(1) as AuthMode
    return (
      <HarchiqProvider>
        <AuthFlowPage
          initialMode={mode}
          onAuthenticated={handleAuthenticated}
          onModeChange={handleAuthModeChange}
        />
      </HarchiqProvider>
    )
  }

  // 404 Not Found
  if (currentPath === '/404') {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-white px-4 text-center text-[#0D0D0D]">
        <div className="text-[13px] font-medium text-[#6E6E6E]">404</div>
        <h1 className="mt-1 text-[24px] font-semibold tracking-[-0.02em]">
          Page not found
        </h1>
        <p className="mt-1.5 max-w-[340px] text-[13.5px] text-[#6E6E6E]">
          The page you are looking for doesn’t exist or may have moved.
        </p>
        <button
          type="button"
          onClick={() => go('/home', { replace: true })}
          className="mt-5 min-h-[42px] rounded-full bg-[#1A63DB] px-6 text-[13px] font-medium text-white hover:opacity-90"
        >
          Back to Home
        </button>
      </div>
    )
  }

  // Public Marketing Pages
  const activeRoute: SiteRoute =
    currentPath === '/about'
      ? 'about'
      : currentPath === '/services'
      ? 'services'
      : currentPath === '/pricing'
      ? 'pricing'
      : 'home'

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0D0D0D]">
      <SiteNavbar activeRoute={activeRoute} onNavigate={navigate} />
      <main className="flex-1">
        {activeRoute === 'home' && <HomePage onNavigate={navigate} />}
        {activeRoute === 'about' && <AboutPage onNavigate={navigate} />}
        {activeRoute === 'services' && <ServicesPage onNavigate={navigate} />}
        {activeRoute === 'pricing' && <PricingPage onNavigate={navigate} />}
      </main>
      <SiteFooter onNavigate={navigate} />
    </div>
  )
}

export default App
