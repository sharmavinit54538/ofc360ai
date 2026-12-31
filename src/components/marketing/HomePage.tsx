import {
  ArrowRight,
  AudioLines,
  CalendarDays,
  GitBranch,
  MessageSquare,
  Users,
  Wallet,
} from 'lucide-react'
import type { SiteRoute } from './SiteNavbar'

interface HomePageProps {
  onNavigate: (route: SiteRoute) => void
}

const CORE_PILLARS = [
  {
    icon: MessageSquare,
    title: 'Conversational HRMS',
    desc: 'Zero menu-hunting. Type a prompt in English or Hinglish to open dashboards, add employees, search profiles, or approve requests inline.',
  },
  {
    icon: AudioLines,
    title: 'Real-Time Voice Mode',
    desc: 'Talk directly to Ofc360 with live microphone reactivity, speech recognition in en-IN & hi-IN, and natural spoken summaries.',
  },
  {
    icon: GitBranch,
    title: '3D Orbital Org Tree',
    desc: 'Explore your company hierarchy in an interactive, razor-sharp 3D orbital view with drag-to-orbit, hover highlights, and Spread control.',
  },
]

const CAPABILITY_CARDS = [
  {
    icon: Users,
    title: 'People Directory & Onboarding',
    desc: 'Add new hires inline with automatic Employee ID generation (e.g., HQ-1042) and instant updates across search, org tree, and headcount.',
  },
  {
    icon: Wallet,
    title: 'Payroll Inputs in ₹ INR',
    desc: 'Manage bonuses, overtime, reimbursements, deductions, and employee payslips with one-click HR Admin & Executive approvals.',
  },
  {
    icon: CalendarDays,
    title: 'Attendance & Leave Workflows',
    desc: 'Daily check-in/check-out for employees, live CL/SL/EL balances, quick leave applications, and inline manager approval queues.',
  },
]

export default function HomePage({ onNavigate }: HomePageProps) {
  const go = (route: SiteRoute) => {
    onNavigate(route)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="mx-auto max-w-[1160px] px-5 pb-16 pt-16 text-center sm:px-8 md:pb-24 md:pt-24">
        <h1 className="mx-auto max-w-[780px] text-[36px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#0D0D0D] sm:text-[48px] md:text-[56px]">
          Run your entire company from one conversation.
        </h1>

        <p className="mx-auto mt-5 max-w-[600px] text-[15px] leading-relaxed text-[#6E6E6E] sm:text-[17px]">
          Ofc360 replaces cluttered HRMS menus with one intelligent workspace. Manage
          employees, payroll, leaves, attendance, and org hierarchy by simply typing or speaking.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => go('app')}
            className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 text-[14px] font-medium text-white transition-all hover:bg-[#262626]"
          >
            <span>Open Live Workspace</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => go('pricing')}
            className="rounded-full border border-[#E5E5E5] bg-white px-6 py-3 text-[14px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#FAFAFA]"
          >
            View Pricing
          </button>
        </div>

        {/* Clean Interactive Workspace Preview */}
        <div className="mx-auto mt-14 max-w-[860px] rounded-3xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 shadow-[0_18px_60px_rgba(0,0,0,0.06)] sm:p-5">
          <div className="rounded-2xl border border-[#EDEDED] bg-white p-5 text-left sm:p-7">
            <div className="flex justify-end">
              <div className="rounded-3xl bg-[#F4F4F4] px-4 py-2 text-[13px] text-[#0D0D0D]">
                Show my dashboard
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[13px] text-[#525252]">
                Here is your live HR Admin overview across Jaipur HQ and remote hubs.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Total Headcount', val: '16', hint: 'Active records' },
                  { label: 'Present Today', val: '14', hint: '88% checked in' },
                  { label: 'Pending Leaves', val: '3', hint: 'Awaiting review' },
                  { label: 'Monthly Payroll', val: '₹39.7 L', hint: 'Base CTC est.' },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-3"
                  >
                    <div className="text-[11px] font-medium text-[#6E6E6E]">{s.label}</div>
                    <div className="mt-1 text-[19px] font-semibold tabular-nums tracking-[-0.02em] text-[#0D0D0D]">
                      {s.val}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8E8E8E]">{s.hint}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between rounded-full border border-[#E5E5E5] bg-white px-4 py-2 text-[13px] text-[#8E8E8E] shadow-[0_4px_18px_rgba(0,0,0,0.04)]">
              <span>Ask Ofc360... (try “Search Priya” or “View Org Tree”)</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1A63DB] text-white">
                <AudioLines className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="mx-auto max-w-[1160px] border-t border-[#EDEDED] px-5 py-16 sm:px-8 md:py-24">
        <div className="max-w-[560px]">
          <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-[#0D0D0D] sm:text-[32px]">
            Designed like a calm chat app. Built like a full HRMS.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#6E6E6E]">
            No training manuals required. Employees, managers, HR teams, and IT admins all work
            in the same intuitive workspace scoped strictly to their role.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {CORE_PILLARS.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#E5E5E5] bg-white p-6 transition-shadow hover:shadow-[0_8px_28px_rgba(0,0,0,0.05)]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F4F4] text-[#0D0D0D]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 text-[16px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#6E6E6E]">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Capability Bento Grid */}
      <section className="border-t border-[#EDEDED] bg-[#FAFAFA] py-16 md:py-24">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-[540px]">
              <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-[#0D0D0D] sm:text-[32px]">
                Everything your people team actually uses.
              </h2>
              <p className="mt-2.5 text-[15px] text-[#6E6E6E]">
                Every module mutates live data immediately across dashboards, profiles, and org charts.
              </p>
            </div>
            <button
              type="button"
              onClick={() => go('services')}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0D0D0D] hover:underline"
            >
              Explore all services
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {CAPABILITY_CARDS.map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-[#E5E5E5] bg-white p-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F4F4F4] text-[#0D0D0D]">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    </span>
                    <h3 className="text-[15px] font-semibold text-[#0D0D0D]">{card.title}</h3>
                  </div>
                  <p className="mt-3 text-[13px] leading-relaxed text-[#6E6E6E]">{card.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 md:py-24">
        <div className="rounded-3xl border border-[#E5E5E5] bg-[#FAFAFA] px-6 py-14 text-center sm:px-12 sm:py-16">
          <h2 className="mx-auto max-w-[560px] text-[28px] font-semibold tracking-[-0.025em] text-[#0D0D0D] sm:text-[36px]">
            Ready to simplify HR?
          </h2>
          <p className="mx-auto mt-3 max-w-[460px] text-[14px] leading-relaxed text-[#6E6E6E] sm:text-[15px]">
            Open the live Ofc360 workspace right in your browser—no setup required.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => go('app')}
              className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#262626]"
            >
              <span>Launch Ofc360</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go('about')}
              className="rounded-full border border-[#E5E5E5] bg-white px-6 py-2.5 text-[14px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
            >
              Read our story
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
