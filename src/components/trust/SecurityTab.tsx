import { Check, ChevronDown, Minus, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { TRUST_CONFIG } from '../../data/trustConfig'

export const SECURITY_TOC = [
  { id: 'sec-overview', label: 'Overview' },
  { id: 'sec-controls', label: 'Security Controls' },
  { id: 'sec-rbac', label: 'Role Permission Matrix' },
  { id: 'sec-faq', label: 'Security FAQ' },
  { id: 'sec-disclosure', label: 'Vulnerability Disclosure' },
]

const SECURITY_CONTROLS = [
  {
    title: 'Least-Privilege SSO Assignment',
    status: 'Active Rule',
    desc: 'Newly signed-in or unverified SSO users default to restricted/pending status and are never auto-promoted to hr-admin, executive, manager, or it-admin.',
  },
  {
    title: 'Role-Based Access Control (RBAC)',
    status: 'Active Rule',
    desc: 'Salary, payroll inputs, org settings, and IT access views remain strictly scoped per role in both UI widgets and Voice Mode replies.',
  },
  {
    title: 'Voice & Microphone Safety',
    status: 'Active Rule',
    desc: 'Microphone opens only during dictation or active Voice Mode; ending a session immediately stops every audio track; no silent background recording.',
  },
  {
    title: 'On-Demand Camera & GPS',
    status: 'Active Rule',
    desc: 'Camera captures occur only during explicit face enrollment or attendance punches and stop immediately afterward; GPS is read once at punch time.',
  },
  {
    title: 'Transport & Storage Encryption',
    status: 'Production Spec',
    desc: 'HTTPS/TLS in transit and encrypted database/object storage at rest for production server deployments.',
  },
  {
    title: 'Audit Logging & Tenant Isolation',
    status: 'Production Spec',
    desc: 'Server-side immutable event logs, isolated organization schemas, and backup recovery targets on live infrastructure.',
  },
]

const RBAC_ROWS = [
  { cap: 'View Org Dashboard', hr: 'yes', exec: 'yes', mgr: 'Team', emp: 'Own', it: 'IT Only' },
  { cap: 'View Compensation / Payroll', hr: 'yes', exec: 'yes', mgr: 'no', emp: 'Own', it: 'no' },
  { cap: 'Approve Leaves', hr: 'yes', exec: 'no', mgr: 'Team', emp: 'no', it: 'no' },
  { cap: 'Add Employees', hr: 'yes', exec: 'no', mgr: 'no', emp: 'no', it: 'no' },
  { cap: 'View All Attendance Photos', hr: 'yes', exec: 'yes', mgr: 'Team', emp: 'Own', it: 'Own' },
  { cap: 'Edit Office Geofences', hr: 'yes', exec: 'no', mgr: 'no', emp: 'no', it: 'no' },
  { cap: 'Manage SSO Roles', hr: 'no', exec: 'no', mgr: 'no', emp: 'no', it: 'yes' },
]

const SECURITY_FAQS = [
  {
    q: 'Does Ofc360 track employee location in the background?',
    a: 'No. Geolocation is requested once when an employee explicitly opens Smart Attendance to check in or out. There is no continuous background tracking.',
  },
  {
    q: 'Does the microphone stay on after Voice Mode closes?',
    a: 'No. Closing Voice Mode, tapping the End button, or unmounting the view aborts speech recognition, cancels speech synthesis, closes the AudioContext, and stops all MediaStreamTracks immediately.',
  },
  {
    q: 'Can regular employees view salaries or other people’s attendance selfies?',
    a: 'No. Both UI widgets and Voice Mode spoken summaries enforce RBAC. Employees only see public directory contact details, their own payslip, and their own attendance records.',
  },
  {
    q: 'How does Ofc360 handle unauthorized SSO logins?',
    a: 'Unverified SSO sign-ins default to a safe Pending / Read-Only status. An IT Admin must explicitly assign an approved role before access is elevated.',
  },
  {
    q: 'Is current face verification ready for anti-spoof production use?',
    a: 'Local preview uses client-side prototype verification (lightweight frame comparison + native FaceDetector when available). Production deployments should wire the provided backend adapter to server-side face matching and liveness detection.',
  },
  {
    q: 'Can an employee withdraw face/location consent or delete their data?',
    a: 'Yes. Employees can open My Data & Controls anytime to toggle punch location and voice consents, delete their enrolled face reference immediately, export their own JSON data, or submit a privacy request.',
  },
]

function PermCell({ val }: { val: string }) {
  if (val === 'yes') {
    return (
      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F0FDF4] text-[#15803D]">
        <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
      </span>
    )
  }
  if (val === 'no') {
    return <Minus className="mx-auto h-3.5 w-3.5 text-[#A3A3A3]" />
  }
  return <span className="text-[11px] font-medium text-[#525252]">{val}</span>
}

export default function SecurityTab() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div className="space-y-10 text-[15px] leading-[1.7] text-[#404040]">
      {/* Hero Summary */}
      <section id="sec-overview" className="scroll-mt-24">
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-[#0D0D0D] sm:text-[32px]">
          Built for role-gated clarity and transparent control.
        </h1>
        <p className="mt-3 text-[15px] text-[#525252]">
          {TRUST_CONFIG.companyName} protects workforce records with least-privilege role scoping,
          on-demand browser sensor permissions, and explicit user data controls across text, voice,
          and attendance workflows.
        </p>

        {TRUST_CONFIG.isDemoMode && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-[13px] leading-relaxed text-[#92400E]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
            <span>
              <strong>Demo environment active:</strong> current workflows run in browser state for
              preview. Production deployments should connect server-side authentication, database
              encryption, and verified face matching.
            </span>
          </div>
        )}
      </section>

      {/* 6 Security Controls Grid */}
      <section id="sec-controls" className="scroll-mt-24">
        <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
          Security Controls
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {SECURITY_CONTROLS.map((ctrl) => {
            const isActive = ctrl.status === 'Active Rule'
            return (
              <div
                key={ctrl.title}
                className="rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[14px] font-semibold text-[#0D0D0D]">{ctrl.title}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      isActive
                        ? 'bg-[#F0FDF4] text-[#15803D]'
                        : 'border border-[#E5E5E5] bg-white text-[#525252]'
                    }`}
                  >
                    {ctrl.status}
                  </span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-[#525252]">{ctrl.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Interactive Role Permission Matrix */}
      <section id="sec-rbac" className="scroll-mt-24">
        <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
          Role Permission Matrix
        </h2>
        <p className="mt-1.5 text-[13px] text-[#6E6E6E]">
          Every chat response, inline card, and voice summary enforces these five roles.
        </p>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#E5E5E5] bg-white">
          <table className="w-full min-w-[600px] border-collapse text-left text-[12px]">
            <thead className="border-b border-[#EDEDED] bg-[#F9F9F8] text-[11px] font-semibold text-[#525252]">
              <tr>
                <th className="sticky left-0 z-10 border-r border-[#EDEDED] bg-[#F9F9F8] px-4 py-3">Capability</th>
                <th className="px-3 py-3 text-center">HR Admin</th>
                <th className="px-3 py-3 text-center">Executive</th>
                <th className="px-3 py-3 text-center">Manager</th>
                <th className="px-3 py-3 text-center">Employee</th>
                <th className="px-3 py-3 text-center">IT Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F4]">
              {RBAC_ROWS.map((row) => (
                <tr key={row.cap}>
                  <td className="sticky left-0 z-10 border-r border-[#F4F4F4] bg-white px-4 py-3 font-medium text-[#0D0D0D]">{row.cap}</td>
                  <td className="px-3 py-3 text-center"><PermCell val={row.hr} /></td>
                  <td className="px-3 py-3 text-center"><PermCell val={row.exec} /></td>
                  <td className="px-3 py-3 text-center"><PermCell val={row.mgr} /></td>
                  <td className="px-3 py-3 text-center"><PermCell val={row.emp} /></td>
                  <td className="px-3 py-3 text-center"><PermCell val={row.it} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Security FAQ */}
      <section id="sec-faq" className="scroll-mt-24">
        <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
          Security FAQ
        </h2>
        <div className="mt-4 divide-y divide-[#EDEDED] rounded-2xl border border-[#E5E5E5] bg-white">
          {SECURITY_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={item.q} className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 text-left text-[14px] font-medium text-[#0D0D0D]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#6E6E6E] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-[13px] leading-relaxed text-[#525252]">{item.a}</p>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Responsible Vulnerability Disclosure */}
      <section id="sec-disclosure" className="scroll-mt-24">
        <div className="rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-5">
          <h2 className="text-[17px] font-semibold text-[#0D0D0D]">
            Responsible Vulnerability Disclosure
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#525252]">
            If you discover a potential security issue, please report it in good faith to{' '}
            <a
              href={`mailto:${TRUST_CONFIG.securityEmail}`}
              className="font-medium text-[#1A63DB] hover:underline"
            >
              {TRUST_CONFIG.securityEmail}
            </a>{' '}
            with clear reproduction steps. Avoid destructive testing, service disruption, or
            accessing other users’ records. We acknowledge good-faith reports promptly and work
            toward verified remediation.
          </p>
        </div>
      </section>
    </div>
  )
}
