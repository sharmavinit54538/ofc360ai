import { TRUST_CONFIG } from './trustConfig'
import type {
  DocumentRequest,
  DocumentTemplate,
  EmployeeIdCard,
  IssuedDocument,
  LetterheadConfig,
} from '../types/hrms'

export const INITIAL_LETTERHEAD_CONFIG: LetterheadConfig = {
  companyName: TRUST_CONFIG.companyName,
  tagline: 'People & Workforce Platform',
  addressLine: TRUST_CONFIG.hqLocation,
  email: 'hr@ofc360.com',
  phone: '',
  website: 'ofc360.com',
  registrationLine: '',
  useGeneratedSeal: true,
  signatoryName: 'Authorized Signatory',
  signatoryTitle: 'Head of People Operations',
  refPrefix: 'HQ/HR/2026-27',
  paperSize: 'A4',
  headerStyle: 'Minimal Line',
  showFooterPageNumbers: true,
}

export const BUILTIN_DOCUMENT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 'tpl-offer-letter',
    name: 'Offer Letter',
    type: 'Offer Letter',
    category: 'Onboarding',
    subjectLine: 'Offer of Employment — {{designation}}',
    bodyTemplate: `Dear {{full_name}},

We are pleased to offer you the position of {{designation}} in the {{department}} team at {{company_name}}, based at {{branch}}.

## Key Terms of Employment
- Designation: {{designation}}
- Department: {{department}}
- Reporting To: {{manager_name}}
- Proposed Joining Date: {{joining_date}}
- Annual Cost to Company (CTC): {{ctc_annual}} ({{ctc_monthly}} per month equivalent)
- Probation Period: {{probation_months}} months from the date of joining
- Notice Period: {{notice_days}} days (or payment in lieu as per company policy)

This offer is contingent upon satisfactory completion of background verification and submission of standard onboarding documents on or before your joining date.

Please sign and return a copy of this letter to confirm your acceptance. We look forward to welcoming you to {{company_name}}.`,
    includeCompensationTable: true,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: true,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-appointment-letter',
    name: 'Appointment Letter',
    type: 'Appointment Letter',
    category: 'Onboarding',
    subjectLine: 'Letter of Appointment — {{employee_id}}',
    bodyTemplate: `Dear {{full_name}},

Further to your acceptance of our offer letter, we are delighted to formally appoint you as {{designation}} ({{employee_id}}) with {{company_name}} effective {{joining_date}}.

## Terms & Conditions
- Location & Work Mode: {{branch}}
- Department: {{department}}
- Reporting Manager: {{manager_name}}
- Probation Period: {{probation_months}} months, subject to performance review
- Compensation: {{ctc_annual}} per annum as detailed in the annexure below
- Notice Period: {{notice_days}} days in writing by either party post-confirmation

## General Obligations
- You are expected to comply with {{company_name}} policies on information security, workplace conduct, and confidentiality.
- Any intellectual property created during the course of employment shall vest in {{company_name}}.

We wish you a rewarding and successful career with us.`,
    includeCompensationTable: true,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: true,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-internship-offer',
    name: 'Internship Offer',
    type: 'Internship Offer',
    category: 'Onboarding',
    subjectLine: 'Internship Offer — {{department}}',
    bodyTemplate: `Dear {{full_name}},

We are pleased to offer you an internship with {{company_name}} in the {{department}} team at {{branch}}.

## Internship Details
- Role: {{designation}}
- Internship Period: {{certificate_period}}
- Mentor / Reporting To: {{manager_name}}
- Expected Start Date: {{joining_date}}
- Stipend: {{ctc_monthly}} per month (applicable as per terms)

You will gain hands-on exposure to live team projects and are required to follow confidentiality and workplace conduct guidelines throughout the program.

Kindly confirm your acceptance to proceed with onboarding.`,
    includeCompensationTable: false,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: false,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-internship-completion',
    name: 'Internship Completion Certificate',
    type: 'Internship Completion',
    category: 'Onboarding',
    subjectLine: 'Certificate of Internship Completion',
    bodyTemplate: `To Whom It May Concern,

This is to certify that {{full_name}} has successfully completed an internship with {{company_name}} in the {{department}} department at {{branch}}.

- Role: {{designation}}
- Duration: {{certificate_period}}
- Reporting Mentor: {{manager_name}}

During the internship, {{full_name}} demonstrated professionalism, curiosity, and a strong willingness to learn while contributing to assigned team initiatives.

We wish {{full_name}} every success in future academic and professional endeavors.`,
    includeCompensationTable: false,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: false,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-confirmation-letter',
    name: 'Confirmation Letter',
    type: 'Confirmation Letter',
    category: 'Employment',
    subjectLine: 'Confirmation of Employment — {{employee_id}}',
    bodyTemplate: `Dear {{full_name}},

We are pleased to inform you that, following the successful completion of your probation period, your employment with {{company_name}} is confirmed effective {{effective_date}}.

- Employee ID: {{employee_id}}
- Designation: {{designation}}
- Department: {{department}}
- Reporting Manager: {{manager_name}}

All other terms and conditions of your appointment letter remain unchanged. Post-confirmation, the standard notice period of {{notice_days}} days applies to both parties.

Thank you for your contributions so far. We look forward to your continued growth with us.`,
    includeCompensationTable: false,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: false,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-salary-revision',
    name: 'Salary Revision / Increment',
    type: 'Salary Revision / Increment',
    category: 'Compensation',
    subjectLine: 'Compensation Revision — Effective {{effective_date}}',
    bodyTemplate: `Dear {{full_name}},

In recognition of your performance and continued contribution to {{company_name}}, we are pleased to revise your annual compensation effective {{effective_date}}.

## Revised Compensation Summary
- Employee ID: {{employee_id}}
- Designation: {{designation}}
- Department: {{department}}
- Revised Annual CTC: {{ctc_annual}} ({{ctc_monthly}} per month)

Please note that individual compensation details are strictly confidential and should not be shared with colleagues.

All other terms of your employment remain unchanged. We appreciate your dedication and look forward to achieving greater milestones together.`,
    includeCompensationTable: true,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: true,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-promotion-letter',
    name: 'Promotion Letter',
    type: 'Promotion Letter',
    category: 'Compensation',
    subjectLine: 'Congratulations on Your Promotion — {{designation}}',
    bodyTemplate: `Dear {{full_name}},

We are delighted to inform you of your promotion to {{designation}} in the {{department}} team, effective {{effective_date}}.

- Employee ID: {{employee_id}}
- Location: {{branch}}
- Reporting Manager: {{manager_name}}
- Revised Annual CTC: {{ctc_annual}}

Your leadership, ownership, and impact have been instrumental to our team's progress. We are confident that you will continue to excel in your expanded responsibilities.

Congratulations on this well-deserved milestone.`,
    includeCompensationTable: true,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: true,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-experience-cert',
    name: 'Experience Certificate',
    type: 'Experience Certificate',
    category: 'Exit',
    subjectLine: 'Experience Certificate — {{employee_id}}',
    bodyTemplate: `To Whom It May Concern,

This is to certify that {{full_name}} ({{employee_id}}) was employed with {{company_name}} from {{joining_date}} to {{last_working_day}}.

## Employment Summary
- Last Held Designation: {{designation}}
- Department: {{department}}
- Base Location: {{branch}}

During their tenure with us, {{full_name}} performed their duties diligently and maintained professional conduct.

We wish {{full_name}} the very best in all future endeavors.`,
    includeCompensationTable: false,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: false,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-relieving-letter',
    name: 'Relieving Letter',
    type: 'Relieving Letter',
    category: 'Exit',
    subjectLine: 'Relieving Letter — {{employee_id}}',
    bodyTemplate: `Dear {{full_name}},

With reference to your resignation, we confirm that you have been relieved from your duties as {{designation}} in the {{department}} department at {{company_name}}, effective the close of business hours on {{last_working_day}}.

- Employee ID: {{employee_id}}
- Date of Joining: {{joining_date}}
- Last Working Day: {{last_working_day}}

Subject to completion of handover and asset clearance, your full and final settlement will be processed in accordance with company policy. You continue to remain bound by confidentiality obligations applicable post-employment.

We thank you for your contributions and wish you success ahead.`,
    includeCompensationTable: false,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: false,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-warning-letter',
    name: 'Warning / Show-Cause Notice',
    type: 'Warning / Show-Cause',
    category: 'Compliance',
    subjectLine: 'Confidential: Written Warning / Show-Cause Notice',
    bodyTemplate: `Dear {{full_name}},

This letter serves as a formal written notice regarding the following concern observed during your employment at {{company_name}}:

## Concern Summary
- Employee ID: {{employee_id}}
- Department: {{department}}
- Matter: {{warning_reason}}

You are requested to submit a written explanation or response to the People & HR team by {{effective_date}}. Please note that adherence to workplace conduct and operational guidelines is mandatory.

This notice is placed in your confidential personnel file. Further non-compliance may result in disciplinary review as per company policy.`,
    includeCompensationTable: false,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: true,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-address-proof',
    name: 'Address Proof / Employment Verification',
    type: 'Address Proof / Verification',
    category: 'General',
    subjectLine: 'Employment Verification Letter — {{employee_id}}',
    bodyTemplate: `To Whom It May Concern,

This is to confirm that {{full_name}} ({{employee_id}}) is currently employed on a full-time basis with {{company_name}}.

## Verification Details
- Full Name: {{full_name}}
- Designation: {{designation}}
- Department: {{department}}
- Work Location: {{branch}}
- Date of Joining: {{joining_date}}
- Purpose: {{noc_purpose}}

This letter is issued at the request of the employee for verification purposes only and does not create any financial guarantee or liability on {{company_name}}.`,
    includeCompensationTable: false,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: false,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-noc',
    name: 'No Objection Certificate (NOC)',
    type: 'NOC',
    category: 'General',
    subjectLine: 'No Objection Certificate — {{employee_id}}',
    bodyTemplate: `To Whom It May Concern,

This is to certify that {{full_name}} ({{employee_id}}), working as {{designation}} in the {{department}} department at {{company_name}} since {{joining_date}}, has our no objection for the following purpose:

- Stated Purpose: {{noc_purpose}}
- Effective / Valid Date: {{effective_date}}

Please note that this certificate is issued strictly for the stated purpose above and bears no financial commitment on behalf of {{company_name}}.`,
    includeCompensationTable: false,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: false,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
  {
    id: 'tpl-appreciation',
    name: 'Appreciation Certificate',
    type: 'Appreciation Certificate',
    category: 'General',
    subjectLine: 'Certificate of Appreciation — {{full_name}}',
    bodyTemplate: `Dear {{full_name}},

On behalf of the leadership team at {{company_name}}, we extend our sincere appreciation for your outstanding contribution as {{designation}} in the {{department}} team.

Your commitment to quality, teamwork, and ownership has set a strong benchmark across {{branch}}.

Thank you for making a meaningful difference. We are proud to have you on our team.`,
    includeCompensationTable: false,
    includeSignatureBlock: true,
    includeSeal: true,
    defaultConfidential: false,
    isBuiltIn: true,
    updatedAt: '2026-12-01',
  },
]

export const INITIAL_ISSUED_DOCUMENTS: IssuedDocument[] = []

export const INITIAL_ID_CARDS: EmployeeIdCard[] = []

export const INITIAL_DOCUMENT_REQUESTS: DocumentRequest[] = []
