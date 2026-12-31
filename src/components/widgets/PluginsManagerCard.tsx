import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  FileText,
  GraduationCap,
  Laptop,
  LifeBuoy,
  LogOut,
  MapPin,
  Megaphone,
  Plane,
  Plug,
  ShieldCheck,
  Target,
  UserPlus,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react'
import { useHarchiq } from '../../data/harchiqStore'
import type { PluginId } from '../../types/hrms'

interface PluginMeta {
  id: PluginId
  name: string
  description: string
  prompt: string
  icon: typeof Wallet
}

export const PLUGIN_CATALOG: PluginMeta[] = [
  {
    id: 'payroll',
    name: 'Payroll Suite',
    description: '14-module payroll cycle, payslips, TDS/statutory, FnF & reimbursements.',
    prompt: 'Payroll approvals',
    icon: Wallet,
  },
  {
    id: 'assets',
    name: 'Assets & Inventory',
    description: 'Hardware tracking, assignments, repairs, software licenses & clearance.',
    prompt: 'Assets & Inventory',
    icon: Laptop,
  },
  {
    id: 'analytics',
    name: 'Analytics & Reports',
    description: 'AI analytics center, attendance/payroll trends, forecasts & report builder.',
    prompt: 'Analytics',
    icon: BarChart3,
  },
  {
    id: 'documents',
    name: 'Documents & ID Cards',
    description: 'HR letter generator, 13 templates, CR80 ID card studio & verification.',
    prompt: 'Documents & ID',
    icon: FileText,
  },
  {
    id: 'recruitment',
    name: 'Recruitment & Hiring (ATS)',
    description: 'Jobs, Kanban pipeline, interviews, scorecards, offers & referrals.',
    prompt: 'Recruitment & Hiring',
    icon: Briefcase,
  },
  {
    id: 'performance',
    name: 'Performance & OKRs',
    description: 'Goals cascade, appraisals, 360° feedback, kudos, 1:1s & PIP plans.',
    prompt: 'Performance & OKRs',
    icon: Target,
  },
  {
    id: 'offboarding',
    name: 'Offboarding & Exits',
    description: 'Resignations, notice periods, clearances, exit surveys & alumni.',
    prompt: 'Offboarding & Exits',
    icon: LogOut,
  },
  {
    id: 'governance',
    name: 'Governance & Ethics',
    description: 'Culture handbook, policies, POSH & IC room, grievances & pulse surveys.',
    prompt: 'Governance',
    icon: ShieldCheck,
  },
  {
    id: 'shifts',
    name: 'Shifts & Timesheets',
    description: 'Weekly rosters, shift swaps, break logs & project timesheets.',
    prompt: 'Shifts & Timesheets',
    icon: CalendarClock,
  },
  {
    id: 'onboarding',
    name: 'Onboarding & Pre-Boarding',
    description: 'Pre-boarding portal, Day 1–90 checklists, BGV tracking & templates.',
    prompt: 'Onboarding',
    icon: UserPlus,
  },
  {
    id: 'helpdesk',
    name: 'HR & IT Helpdesk',
    description: 'Ticketing queue, live FAQ deflection, internal notes & SLA tracking.',
    prompt: 'Helpdesk',
    icon: LifeBuoy,
  },
  {
    id: 'travel',
    name: 'Travel & Expenses',
    description: 'Pre-trip requests, mileage calculator, advances & Payroll #12 sync.',
    prompt: 'Travel & Expenses',
    icon: Plane,
  },
  {
    id: 'booking',
    name: 'Room, Desk & Parking',
    description: 'Conference rooms, hot desks, EV parking, timelines & .ics invites.',
    prompt: 'Book room',
    icon: Building2,
  },
  {
    id: 'lms',
    name: 'LMS & Skill Matrix',
    description: 'Courses, learning paths, skill-gap heatmap, certifications & stipends.',
    prompt: 'LMS & Skills',
    icon: GraduationCap,
  },
  {
    id: 'field-visits',
    name: 'Field Sales Visits',
    description: 'Shift-hours explicit check-ins, client directory, route log & claims.',
    prompt: 'Field visits',
    icon: MapPin,
  },
  {
    id: 'canteen',
    name: 'Canteen & Event Passes',
    description: 'Daily meal opt-in, office events RSVP, digital tokens & vendor billing.',
    prompt: 'Canteen',
    icon: UtensilsCrossed,
  },
  {
    id: 'attendance-leave',
    name: 'Attendance & Leave',
    description: 'Leave policies, team calendar, approvals, accruals, comp-off & holidays.',
    prompt: 'Attendance & leave',
    icon: CalendarDays,
  },
  {
    id: 'announcements',
    name: 'Announcements',
    description: 'Company noticeboard, targeted broadcasts, pinned updates & read tracking.',
    prompt: 'Announcements',
    icon: Megaphone,
  },
  {
    id: 'it-access',
    name: 'IT & Access',
    description: 'SSO provisioning, least-privilege role requests & access approvals.',
    prompt: 'IT access & SSO',
    icon: ShieldCheck,
  },
]

const CORE_MODULES = [
  'Dashboard',
  'Directory',
  'Org Tree',
]

interface PluginsManagerCardProps {
  onRunPrompt: (prompt: string) => void
}

export default function PluginsManagerCard({ onRunPrompt }: PluginsManagerCardProps) {
  const { role, enabledPlugins, togglePlugin } = useHarchiq()
  const canManage = role === 'hr-admin' || role === 'executive' || role === 'it-admin'
  const activeCount = Object.values(enabledPlugins).filter(Boolean).length

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEDED] px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F4F4F4] text-[#0D0D0D]">
            <Plug className="h-4 w-4" strokeWidth={1.8} />
          </div>
          <div>
            <h3 className="text-[14px] font-semibold text-[#0D0D0D]">Plugins</h3>
            <p className="text-[11px] text-[#6E6E6E]">
              {activeCount} of {PLUGIN_CATALOG.length} plugins enabled · Changes update sidebar & quick menu instantly
            </p>
          </div>
        </div>
        {!canManage && (
          <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[10.5px] font-medium text-[#6E6E6E]">
            View only
          </span>
        )}
      </div>

      <div className="space-y-4 p-4">
        {/* Core Always-ON Strip */}
        <div className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5">
          <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-[#6E6E6E]">
            Core (Always ON)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CORE_MODULES.map((m) => (
              <span
                key={m}
                className="rounded-full border border-[#E5E5E5] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#404040]"
              >
                {m}
              </span>
            ))}
          </div>
        </div>

        {/* Toggleable Plugins Grid */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PLUGIN_CATALOG.map((plugin) => {
            const Icon = plugin.icon
            const isOn = enabledPlugins[plugin.id]
            return (
              <div
                key={plugin.id}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 transition-colors ${
                  isOn ? 'border-[#E5E5E5] bg-white' : 'border-[#EDEDED] bg-[#FAFAFA] opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isOn ? 'bg-[#EFF6FF] text-[#1A63DB]' : 'bg-[#EFEFEF] text-[#8E8E8E]'
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </div>
                    <div>
                      <div className="text-[13px] font-semibold text-[#0D0D0D]">{plugin.name}</div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-[#6E6E6E]">
                        {plugin.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    aria-label={`Toggle ${plugin.name}`}
                    disabled={!canManage}
                    onClick={() => togglePlugin(plugin.id)}
                    className={`relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
                      isOn ? 'bg-[#1A63DB]' : 'bg-[#D4D4D4]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                        isOn ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-[#F4F4F4] pt-2.5 text-[11px]">
                  <span className={isOn ? 'font-medium text-[#15803D]' : 'text-[#6E6E6E]'}>
                    {isOn ? 'Active in workspace' : 'Disabled (hidden from sidebar)'}
                  </span>
                  {isOn && (
                    <button
                      type="button"
                      onClick={() => onRunPrompt(plugin.prompt)}
                      className="font-medium text-[#1A63DB] hover:underline"
                    >
                      Open →
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
