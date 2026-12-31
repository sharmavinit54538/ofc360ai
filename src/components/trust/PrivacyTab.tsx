import { ArrowRight } from 'lucide-react'
import { TRUST_CONFIG } from '../../data/trustConfig'

export const PRIVACY_TOC = [
  { id: 'priv-glance', label: 'Privacy at a Glance' },
  { id: 'priv-scope', label: '1. Scope & Roles' },
  { id: 'priv-data', label: '2. Data Categories' },
  { id: 'priv-purpose', label: '3. Purpose & Consent' },
  { id: 'priv-voice', label: '4. Voice Mode' },
  { id: 'priv-sharing', label: '5. Sharing & Processors' },
  { id: 'priv-retention', label: '6. Retention & Deletion' },
  { id: 'priv-local', label: '7. Browser Storage' },
  { id: 'priv-rights', label: '8. Individual Rights' },
  { id: 'priv-breach', label: '9. Safeguards & Breach' },
  { id: 'priv-grievance', label: '10. Grievance Officer' },
  { id: 'priv-updates', label: '11. Policy Updates' },
]

interface PrivacyTabProps {
  onOpenControls: () => void
}

export default function PrivacyTab({ onOpenControls }: PrivacyTabProps) {
  return (
    <div className="space-y-9 text-[15px] leading-[1.7] text-[#404040]">
      <section id="priv-glance" className="scroll-mt-24">
        <h1 className="text-[28px] font-semibold tracking-[-0.025em] text-[#0D0D0D] sm:text-[32px]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-[14px] text-[#6E6E6E]">
          Structured around India’s Digital Personal Data Protection (DPDP) Act, 2023 principles of
          transparency, purpose limitation, consent, and user control.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-4">
            <div className="text-[12px] font-semibold text-[#0D0D0D]">What we process</div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#525252]">
              Profile, HR records, punch-time location, attendance selfie reference, and voice
              prompt text.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-4">
            <div className="text-[12px] font-semibold text-[#0D0D0D]">What we do NOT do</div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#525252]">
              Sell personal data, run background GPS tracking, or keep hidden mic recordings
              running.
            </p>
          </div>
          <div className="rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-4">
            <div className="text-[12px] font-semibold text-[#0D0D0D]">Your control</div>
            <p className="mt-1.5 text-[12px] leading-relaxed text-[#525252]">
              Toggle consents, delete enrolled face data, export your own records, or raise a
              grievance anytime.
            </p>
          </div>
        </div>
      </section>

      <section id="priv-scope" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">1. Scope & Role Distinction</h2>
        <p className="mt-2">
          For workforce records managed inside an organization’s {TRUST_CONFIG.companyName}{' '}
          workspace, the employing organization acts as the primary decision-maker determining why
          and how employee data is processed. {TRUST_CONFIG.companyName} acts as the workspace
          service provider operating according to the organization’s configuration and applicable
          law.
        </p>
      </section>

      <section id="priv-data" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">
          2. Categories of Personal Data Processed
        </h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-[#E5E5E5]">
          <table className="w-full min-w-[520px] border-collapse text-left text-[13px]">
            <thead className="border-b border-[#EDEDED] bg-[#F9F9F8] text-[11px] font-semibold text-[#525252]">
              <tr>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Examples</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F4]">
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Account & Work Profile</td>
                <td className="px-4 py-2.5 text-[#525252]">Name, work email, phone, role, department, manager, location</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Compensation & Payroll</td>
                <td className="px-4 py-2.5 text-[#525252]">Annual CTC, bonuses, overtime, reimbursements, deductions</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Attendance Selfies & Reference</td>
                <td className="px-4 py-2.5 text-[#525252]">Optional enrolled reference selfie and punch-time verification snapshots</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">On-Demand Punch Geolocation</td>
                <td className="px-4 py-2.5 text-[#525252]">Single latitude/longitude reading and accuracy radius at punch time</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Voice Command Transcripts</td>
                <td className="px-4 py-2.5 text-[#525252]">Converted text prompts when using dictation or Live Voice Mode</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Browser / Audit Logs</td>
                <td className="px-4 py-2.5 text-[#525252]">Session actions such as role changes, SSO approvals, consent updates</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="priv-purpose" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">3. Purpose of Processing & Consent</h2>
        <p className="mt-2">
          Personal data is processed solely to deliver core HR operations such as onboarding,
          attendance, leave workflows, org hierarchy display, payroll review, and IT access
          governance. Optional <strong>Face Attendance</strong> and <strong>Location verification</strong>{' '}
          rely on separate voluntary consent; employees may use an HR-approved manual or
          alternative check-in method if they decline biometric or GPS verification.
        </p>
      </section>

      <section id="priv-voice" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">4. How Voice Mode Works</h2>
        <p className="mt-2">
          Voice Mode uses your browser’s built-in speech recognition and speech synthesis APIs.
          Microphone audio is captured only while dictation or Live Voice Mode is open and stops
          immediately when you mute, exit, or close the tab.
        </p>
      </section>

      <section id="priv-sharing" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">5. Data Sharing & Service Categories</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-[#E5E5E5]">
          <table className="w-full min-w-[520px] border-collapse text-left text-[13px]">
            <thead className="border-b border-[#EDEDED] bg-[#F9F9F8] text-[11px] font-semibold text-[#525252]">
              <tr>
                <th className="px-4 py-2.5">Service Category</th>
                <th className="px-4 py-2.5">Purpose & Safeguards</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F4]">
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Infrastructure Hosting</td>
                <td className="px-4 py-2.5 text-[#525252]">Compute and database hosting configured per deployment region with contractual safeguards</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Email / Notification Delivery</td>
                <td className="px-4 py-2.5 text-[#525252]">Sending onboarding, leave, and approval notifications</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">AI / Speech Processing</td>
                <td className="px-4 py-2.5 text-[#525252]">Browser-level speech APIs or customer-configured processing endpoints</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Auth / SSO Providers</td>
                <td className="px-4 py-2.5 text-[#525252]">Federated workspace sign-in subject to least-privilege assignment</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="priv-retention" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">6. Data Retention & Deletion Policy</h2>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-[#E5E5E5]">
          <table className="w-full min-w-[520px] border-collapse text-left text-[13px]">
            <thead className="border-b border-[#EDEDED] bg-[#F9F9F8] text-[11px] font-semibold text-[#525252]">
              <tr>
                <th className="px-4 py-2.5">Data Type</th>
                <th className="px-4 py-2.5">Retention Principle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F4]">
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Active Employment Records</td>
                <td className="px-4 py-2.5 text-[#525252]">Retained for the duration of employment and organization policy</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Enrolled Face Reference</td>
                <td className="px-4 py-2.5 text-[#525252]">Deletable anytime by the employee or HR Admin</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Attendance Punches & Photos</td>
                <td className="px-4 py-2.5 text-[#525252]">Retained as configured by the employer for audit and payroll cycles</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0D0D0D]">Audit & Statutory Records</td>
                <td className="px-4 py-2.5 text-[#525252]">Subject to statutory tax, payroll, and legal compliance exceptions</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="priv-local" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">7. Browser Local Storage Notice</h2>
        <p className="mt-2">
          In this preview workspace, employee records, attendance punches, enrolled face snapshots,
          consents, and session activity are stored in browser memory during your active session.
          Refreshing the page resets demo state cleanly.
        </p>
      </section>

      <section id="priv-rights" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">8. Individual Rights</h2>
        <p className="mt-2">
          Individuals may request access to their records, correction of inaccurate details,
          withdrawal of optional consents, erasure of eligible data, or grievance redressal.
        </p>
        <button
          type="button"
          onClick={onOpenControls}
          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#1A63DB] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#1554BE]"
        >
          <span>Open My Data & Controls</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      <section id="priv-breach" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">
          9. Security Safeguards & Personal Data Breach Response
        </h2>
        <p className="mt-2">
          Production deployments implement reasonable technical and organizational safeguards
          including TLS encryption, strict RBAC, and isolated tenants. In the event of a confirmed
          personal data breach, affected organizations and applicable authorities are notified as
          required by law.
        </p>
      </section>

      <section id="priv-grievance" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">10. Grievance Officer & Contact</h2>
        <div className="mt-2 rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-4 text-[13px]">
          <p className="font-medium text-[#0D0D0D]">{TRUST_CONFIG.grievanceOfficer}</p>
          <p className="mt-1 text-[#525252]">{TRUST_CONFIG.hqLocation}</p>
          <p className="mt-1 text-[#525252]">
            Privacy:{' '}
            <a href={`mailto:${TRUST_CONFIG.privacyEmail}`} className="text-[#1A63DB] hover:underline">
              {TRUST_CONFIG.privacyEmail}
            </a>{' '}
            · Support:{' '}
            <a href={`mailto:${TRUST_CONFIG.supportEmail}`} className="text-[#1A63DB] hover:underline">
              {TRUST_CONFIG.supportEmail}
            </a>
          </p>
        </div>
      </section>

      <section id="priv-updates" className="scroll-mt-24">
        <h2 className="text-[18px] font-semibold text-[#0D0D0D]">11. Updates to This Policy</h2>
        <p className="mt-2">
          We may update this Privacy Policy as features evolve. Material changes will be reflected
          via an updated version number and “Last Updated” date at the top of this document.
        </p>
      </section>
    </div>
  )
}
