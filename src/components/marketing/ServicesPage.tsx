import {
  ArrowRight,
  AudioLines,
  CalendarDays,
  Check,
  GitBranch,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react'
import type { SiteRoute } from './SiteNavbar'

interface ServicesPageProps {
  onNavigate: (route: SiteRoute) => void
}

const MODULES = [
  {
    icon: Users,
    title: 'Core HRMS & Onboarding',
    desc: 'Employee profiles, reporting lines, locations, work modes, and instant inline onboarding with auto-generated Employee IDs.',
    bullets: ['Live searchable directory', 'Copy-ready work email & phone', 'Dynamic manager linking'],
  },
  {
    icon: AudioLines,
    title: 'Conversational AI & Voice Mode',
    desc: 'Type naturally in English or Hinglish—or switch to real-time Voice Mode with microphone reactivity and spoken summaries.',
    bullets: ['Typo-tolerant fuzzy intent router', 'en-IN & hi-IN speech support', 'RBAC-safe spoken answers'],
  },
  {
    icon: Wallet,
    title: 'Payroll Inputs & ₹ Payslips',
    desc: 'Review bonus, overtime, reimbursement, and deduction inputs in INR with live approval status and self-service payslip cards.',
    bullets: ['₹ Lakh / Crore formatting', 'One-click Approve / Reject', 'Monthly earnings & deductions'],
  },
  {
    icon: CalendarDays,
    title: 'Attendance & Leave Workflows',
    desc: 'Daily check-in/check-out toggle for employees, live CL/SL/EL balances, mini leave request form, and manager approval queues.',
    bullets: ['Real-time present count', 'Instant balance visibility', 'Self-service leave submission'],
  },
  {
    icon: GitBranch,
    title: '3D Orbital Org Tree',
    desc: 'Interactive, razor-sharp card-based 3D hierarchy projecting HQ, departments, and teams with smooth orbit physics and Spread control.',
    bullets: ['Drag to orbit & scroll to zoom', 'Hover ancestor path highlight', 'Live-synced with directory'],
  },
  {
    icon: ShieldCheck,
    title: 'IT Assets & SSO Governance',
    desc: 'Track assigned laptops and manage Google Workspace SSO access requests safely with audit-ready explicit role assignment.',
    bullets: ['Safe read-only default for SSO', 'Privileged role confirmation', 'Device inventory tracking'],
  },
]

const RBAC_MATRIX = [
  { role: 'HR Admin', dashboard: 'Full Org', onboarding: 'Create', payroll: 'Approve', leave: 'Approve All', itAccess: 'Read-only' },
  { role: 'Executive', dashboard: 'Growth & Burn', onboarding: '—', payroll: 'Approve', leave: 'View', itAccess: 'Read-only' },
  { role: 'Manager', dashboard: 'My Team', onboarding: '—', payroll: 'Restricted', leave: 'Direct Reports', itAccess: 'Restricted' },
  { role: 'Employee', dashboard: 'Self-Service', onboarding: '—', payroll: 'Own Payslip', leave: 'Apply Own', itAccess: 'Restricted' },
  { role: 'IT Admin', dashboard: 'Security & Devices', onboarding: 'Read-only', payroll: 'Restricted', leave: 'Apply Own', itAccess: 'Full Control' },
]

export default function ServicesPage({ onNavigate }: ServicesPageProps) {
  const go = (route: SiteRoute) => {
    onNavigate(route)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="mx-auto max-w-[1160px] px-5 pb-12 pt-16 sm:px-8 md:pt-24">
        <div className="max-w-[660px]">
          <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#1A63DB]">
            Services & Modules
          </p>
          <h1 className="mt-3 text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#0D0D0D] sm:text-[46px]">
            Every core HR workflow, delivered inside one clean stream.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#6E6E6E] sm:text-[17px]">
            Adopt the complete Ofc360 suite on day one. Every module below is already live inside
            our interactive workspace so you can test it directly.
          </p>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="mx-auto max-w-[1160px] px-5 pb-16 sm:px-8 md:pb-24">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => {
            const Icon = m.icon
            return (
              <div
                key={m.title}
                className="flex flex-col rounded-2xl border border-[#E5E5E5] bg-white p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F4F4] text-[#0D0D0D]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 text-[16px] font-semibold text-[#0D0D0D]">{m.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#6E6E6E]">{m.desc}</p>
                <ul className="mt-4 space-y-2 border-t border-[#F4F4F4] pt-4 text-[12px] text-[#525252]">
                  {m.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#0D0D0D]" strokeWidth={2.2} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      </section>

      {/* Implementation Steps */}
      <section className="border-y border-[#EDEDED] bg-[#FAFAFA] py-16 md:py-20">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0D0D0D] sm:text-[28px]">
            How Implementation Works
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              { step: 'Step 1', title: 'Import your team', desc: 'Bring in employee records, departments, reporting managers, and work locations in minutes.' },
              { step: 'Step 2', title: 'Assign RBAC roles', desc: 'Map HR Admin, Executive, Manager, Employee, and IT Admin permissions with safe SSO defaults.' },
              { step: 'Step 3', title: 'Go live via chat & voice', desc: 'Your entire company starts checking in, applying leave, and viewing org structure on day one.' },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl border border-[#E5E5E5] bg-white p-6">
                <div className="text-[11px] font-semibold text-[#1A63DB]">{s.step}</div>
                <h3 className="mt-2 text-[16px] font-semibold text-[#0D0D0D]">{s.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#6E6E6E]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RBAC Matrix */}
      <section className="mx-auto max-w-[1160px] px-5 py-16 sm:px-8 md:py-20">
        <div className="max-w-[540px]">
          <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0D0D0D] sm:text-[28px]">
            Exact Role-Based Access Matrix
          </h2>
          <p className="mt-2 text-[14px] text-[#6E6E6E]">
            Every prompt, voice reply, and inline widget strictly enforces these five roles.
          </p>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E5E5E5] bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
            <thead className="border-b border-[#EDEDED] bg-[#FAFAFA] text-[12px] font-medium text-[#6E6E6E]">
              <tr>
                <th className="px-5 py-3">Role</th>
                <th className="px-4 py-3">Dashboard</th>
                <th className="px-4 py-3">Onboarding</th>
                <th className="px-4 py-3">Payroll</th>
                <th className="px-4 py-3">Leave</th>
                <th className="px-5 py-3">IT & SSO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F4]">
              {RBAC_MATRIX.map((row) => (
                <tr key={row.role}>
                  <td className="px-5 py-3 font-medium text-[#0D0D0D]">{row.role}</td>
                  <td className="px-4 py-3 text-[#525252]">{row.dashboard}</td>
                  <td className="px-4 py-3 text-[#525252]">{row.onboarding}</td>
                  <td className="px-4 py-3 text-[#525252]">{row.payroll}</td>
                  <td className="px-4 py-3 text-[#525252]">{row.leave}</td>
                  <td className="px-5 py-3 text-[#525252]">{row.itAccess}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => go('app')}
            className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 text-[14px] font-medium text-white hover:bg-[#262626]"
          >
            <span>Test these modules live</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  )
}
