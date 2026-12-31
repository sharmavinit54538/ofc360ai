import { TRUST_CONFIG } from '../../data/trustConfig'

const TERMS_SECTIONS = [
  {
    id: 'terms-1',
    title: '1. Acceptance & Authorized Workspace Use',
    short: 'Use Ofc360 only as an authorized member of your organization.',
    body: `By accessing or using ${TRUST_CONFIG.companyName}, you agree to these Terms & Conditions on behalf of yourself or your organization. Workspaces are intended strictly for legitimate internal business and human resource operations.`,
  },
  {
    id: 'terms-2',
    title: '2. Accounts, SSO & Role Integrity',
    short: 'Admins must carefully verify users before assigning privileged roles.',
    body: 'Organization administrators are responsible for reviewing SSO sign-in requests and assigning appropriate roles (hr-admin, executive, manager, employee, it-admin). Unverified accounts remain restricted until explicitly approved.',
  },
  {
    id: 'terms-3',
    title: '3. Employer Data & Consent Responsibilities',
    short: 'Employers must collect lawful notice and consent before enabling biometrics or GPS.',
    body: 'Customers using Smart Attendance or payroll modules are responsible for providing clear employee notices and obtaining applicable voluntary consents before collecting face references, attendance selfies, or punch-time location.',
  },
  {
    id: 'terms-4',
    title: '4. Acceptable Use Policy',
    short: 'Do not spoof cameras/GPS, impersonate users, or bypass permissions.',
    body: 'Users must not attempt to spoof geolocation or camera checks, probe or bypass RBAC restrictions, scrape unauthorized employee records, impersonate coworkers, or introduce malicious code.',
  },
  {
    id: 'terms-5',
    title: '5. AI Assistant & Voice Output Notice',
    short: 'AI replies assist speed—humans must approve payroll and employment decisions.',
    body: 'Conversational and spoken responses are provided for workflow convenience. HR, Finance, and leadership must independently review and approve payroll disbursements, statutory filings, and formal employment decisions.',
  },
  {
    id: 'terms-6',
    title: '6. Prototype / Demo Verification Notice',
    short: 'Current local checks are previews; live production needs server-side validation.',
    body: 'Features labeled “Prototype Verification Mode” or “Demo Simulation” perform client-side checks for preview purposes and are not a substitute for server-side identity verification, liveness detection, or compliance auditing.',
  },
  {
    id: 'terms-7',
    title: '7. Intellectual Property',
    short: 'Ofc360 owns the software; you own your company and employee data.',
    body: `${TRUST_CONFIG.companyName} retains all rights to the platform software, design system, and interfaces. Customers retain full ownership of all employee records, uploads, and organizational data entered into the workspace.`,
  },
  {
    id: 'terms-8',
    title: '8. Billing, Subscription & Applicable Taxes',
    short: 'Paid plans are billed in INR plus applicable GST per your Order Form.',
    body: 'Commercial subscriptions, billing intervals, and applicable GST are governed by the active Order Form or pricing agreement executed between the customer and the legal entity.',
  },
  {
    id: 'terms-9',
    title: '9. Availability, Maintenance & Feature Updates',
    short: 'We continuously improve the workspace and schedule maintenance transparently.',
    body: 'We aim to keep the service reliable and may release feature updates, security patches, or scheduled maintenance windows with reasonable advance notice for production accounts.',
  },
  {
    id: 'terms-10',
    title: '10. Confidentiality & Data Protection',
    short: 'Both sides protect confidential business and employee information.',
    body: 'Each party agrees to protect non-public business and personal data using reasonable safeguards and to process personal data in accordance with the accompanying Privacy Policy.',
  },
  {
    id: 'terms-11',
    title: '11. Suspension, Termination & Data Export Window',
    short: 'You can export your organization’s data before account closure.',
    body: 'Access may be suspended for material breach or security risk. Following termination, customers receive a reasonable window to export authorized organizational records before deletion.',
  },
  {
    id: 'terms-12',
    title: '12. Warranties & Limitation of Liability',
    short: 'Standard commercial terms—subject to advocate review before live launch.',
    body: 'Except as expressly stated in a written agreement, the service is provided “as is” without implied warranties, and aggregate liability is limited as set out in the governing commercial contract (pending final legal review).',
  },
  {
    id: 'terms-13',
    title: '13. Governing Law & Dispute Resolution',
    short: 'Laws of India apply; competent courts at Jaipur, Rajasthan.',
    body: `Parties will first attempt to resolve disputes amicably in good faith. These Terms are governed by the laws of India, subject to the jurisdiction of competent courts at ${TRUST_CONFIG.governingCity}.`,
  },
  {
    id: 'terms-14',
    title: '14. Contact & Legal Notices',
    short: 'Reach our team directly for legal or support inquiries.',
    body: `Legal and privacy notices may be sent to ${TRUST_CONFIG.privacyEmail}, security reports to ${TRUST_CONFIG.securityEmail}, and general inquiries to ${TRUST_CONFIG.supportEmail}.`,
  },
]

export const TERMS_TOC = TERMS_SECTIONS.map((s) => ({
  id: s.id,
  label: s.title,
}))

export default function TermsTab() {
  return (
    <div className="space-y-8 text-[15px] leading-[1.7] text-[#404040]">
      <header>
        <h1 className="text-[28px] font-semibold tracking-[-0.025em] text-[#0D0D0D] sm:text-[32px]">
          Terms & Conditions
        </h1>
        <p className="mt-2 text-[14px] text-[#6E6E6E]">
          Plain-English B2B SaaS HRMS terms for {TRUST_CONFIG.legalEntityName}.
        </p>
      </header>

      {TERMS_SECTIONS.map((sec) => (
        <section key={sec.id} id={sec.id} className="scroll-mt-24">
          <h2 className="text-[18px] font-semibold text-[#0D0D0D]">{sec.title}</h2>
          <div className="mt-1.5 inline-flex items-center rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-3 py-0.5 text-[12px] text-[#525252]">
            <strong className="mr-1.5 font-medium text-[#0D0D0D]">In short:</strong>
            {sec.short}
          </div>
          <p className="mt-2.5 text-[14px] leading-[1.7] text-[#404040]">{sec.body}</p>
        </section>
      ))}
    </div>
  )
}
