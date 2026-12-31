export type UserRole = 'hr-admin' | 'executive' | 'manager' | 'employee' | 'it-admin'

export interface RoleMeta {
  id: UserRole
  label: string
  shortLabel: string
  description: string
  userId: string
}

export type DepartmentName =
  | 'Engineering'
  | 'Product & Design'
  | 'People & HR'
  | 'Finance & Legal'
  | 'Sales & Growth'
  | 'Operations'

export type WorkMode = 'On-site' | 'Hybrid' | 'Remote'

export type EmployeeStatus = 'Active' | 'On Leave' | 'Onboarding' | 'Offboarding'

export interface Employee {
  id: string
  name: string
  email: string
  personalEmail?: string
  phone: string
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say'
  dob?: string
  maritalStatus?: 'Single' | 'Married' | 'Divorced' | 'Widowed' | 'Prefer not to say'
  department: DepartmentName
  designation: string
  role: UserRole
  managerId: string | null
  location: string
  workMode: WorkMode
  joiningDate: string
  birthMonthDay?: string // MM-DD only (never store/display birth year or age)
  annualCtc: number // INR
  status: EmployeeStatus
  attendanceRate: number // percentage
  leaveBalance: {
    cl: number
    sl: number
    el: number
  }
  laptopAsset?: string
  checkedInToday?: boolean
  checkInTime?: string
}

export type LeaveType = 'Casual Leave' | 'Sick Leave' | 'Earned Leave' | 'Work From Home'
export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected'

export interface LeaveRequest {
  id: string
  employeeId: string
  type: LeaveType
  startDate: string
  endDate: string
  days: number
  reason: string
  status: ApprovalStatus
  createdAt: string
  halfDaySlot?: 'Full Day' | 'First Half' | 'Second Half'
  attachmentLabel?: string
  escalatedToHr?: boolean
  rejectionReason?: string
  sandwichDaysCount?: number
}

export type LeaveSuiteTabId =
  | 'my-leave'
  | 'calendar'
  | 'approvals'
  | 'balances'
  | 'policies'

export interface LeavePolicyRule {
  id: string
  code: 'CL' | 'SL' | 'EL' | 'CO' | 'OPT'
  name: string
  annualQuota: number
  accrualCadence: 'Monthly' | 'Yearly'
  carryForwardCap: number
  lapseRule: string
  encashable: boolean
  maxConsecutiveDays: number
  noticeDays: number
  sandwichRuleEnabled: boolean
  compOffExpiryDays?: number
}

export interface HolidayEntry {
  id: string
  name: string
  date: string
  branch: 'All' | 'Jaipur HQ' | 'Bengaluru Hub'
  restricted: boolean
}

export interface BlackoutPeriod {
  id: string
  label: string
  startDate: string
  endDate: string
  department: 'All' | DepartmentName
}

export interface LeaveLedgerEntry {
  id: string
  employeeId: string
  policyCode: 'CL' | 'SL' | 'EL' | 'CO' | 'OPT'
  kind:
    | 'Opening'
    | 'Monthly Accrual'
    | 'Used'
    | 'Carry Forward'
    | 'Lapsed'
    | 'Comp-Off Earned'
    | 'Manual Adjustment'
  daysDelta: number
  note: string
  date: string
}

export interface CompOffClaim {
  id: string
  employeeId: string
  workedDate: string
  reason: string
  expiresAt: string
  status: ApprovalStatus
  createdAt: string
}

export type PayrollSuiteTabId =
  | 'overview'
  | 'run-cycle'
  | 'inputs-claims'
  | 'comp-people'
  | 'compliance-reports'

export type PayrollRunStatus =
  | 'Draft'
  | 'Validating'
  | 'Pending Approval'
  | 'Approved'
  | 'Processing'
  | 'Paid'
  | 'Locked'

export interface SalaryComponent {
  id: string
  name: string
  kind: 'earning' | 'deduction' | 'employer'
  mode: '% of CTC' | '% of Basic' | 'Fixed ₹' | 'Balancing Residual' | 'Configurable Rate'
  value: number
}

export interface SalaryStructure {
  id: string
  name: string
  description: string
  components: SalaryComponent[]
}

export interface PayrollRun {
  id: string
  monthLabel: string
  payDate: string
  cutoffDate: string
  status: PayrollRunStatus
  selectedEmployeeIds: string[]
  submittedByRole?: UserRole
  approvedByRole?: UserRole
  approvedAt?: string
  lockedAt?: string
  published?: boolean
  notes?: string
}

export interface PayrollValidationIssue {
  id: string
  runId: string
  employeeId?: string
  severity: 'Blocking' | 'Warning'
  category:
    | 'Missing Bank'
    | 'Missing PAN'
    | 'LOP Mismatch'
    | 'Unapproved Input'
    | 'High Variance'
    | 'Zero/Negative Net'
    | 'Pending Reimbursement'
  message: string
  resolved: boolean
  overrideNote?: string
}

export interface PayrollLineItem {
  employeeId: string
  runId: string
  earnings: Record<string, number>
  deductions: Record<string, number>
  employerContributions: Record<string, number>
  lopDays: number
  paidDays: number
  variableTotal: number
  reimbursementTotal: number
  grossPay: number
  totalDeductions: number
  netPay: number
  previousNetPay: number
  variancePct: number
  paymentStatus: 'Ready' | 'On Hold' | 'Paid' | 'Failed'
  paymentMode: 'Bank Transfer / NEFT' | 'UPI' | 'Cheque'
  bankRefUtr?: string
  reconciledAt?: string
  holdReason?: string
}

export type ReimbursementStatus =
  | 'Submitted'
  | 'Pending Manager'
  | 'Pending HR'
  | 'Approved'
  | 'Included in Payroll'
  | 'Paid'
  | 'Rejected'

export interface ReimbursementClaim {
  id: string
  employeeId: string
  category:
    | 'Travel'
    | 'Fuel / Conveyance'
    | 'Meals'
    | 'Internet / Phone'
    | 'Office Supplies'
    | 'Medical / Other'
  expenseDate: string
  amountINR: number
  description: string
  receiptFileName?: string
  status: ReimbursementStatus
  approverNote?: string
  payrollRunId?: string
  paidRef?: string
}

export interface SalaryRevision {
  id: string
  employeeId: string
  effectiveDate: string
  reason: 'Annual Increment' | 'Promotion' | 'Market Adjustment' | 'Role Change'
  previousCTC: number
  newCTC: number
  incrementPct: number
  structureId: string
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Applied' | 'Rejected'
  proposedByRole: UserRole
  approvedByRole?: UserRole
  note?: string
}

export interface FinalSettlement {
  id: string
  employeeId: string
  resignationDate: string
  lastWorkingDay: string
  payableDays: number
  earnedSalaryINR: number
  leaveEncashmentDays: number
  leaveEncashmentINR: number
  pendingReimbursementsINR: number
  pendingBonusINR: number
  gratuityEstimateINR: number
  noticeRecoveryINR: number
  assetRecoveryINR: number
  otherDeductionsINR: number
  tdsAdjustmentINR: number
  netSettlementINR: number
  assetClearanceDone: boolean
  itClearanceDone: boolean
  status: 'Draft' | 'Pending Clearances' | 'Pending Approval' | 'Approved' | 'Settled'
  settlementNote?: string
}

export interface StatutoryRuleConfig {
  epfRatePct: number
  epfWageCapEnabled: boolean
  epfCapAmountINR: number
  esiRatePct: number
  esiThresholdINR: number
  ptMonthlyINR: number
  ptStateLabel: string
  workingDaysBasis: 'Calendar Days' | 'Fixed 30' | 'Working Days'
  roundingMode: 'Nearest ₹1' | 'Nearest ₹10'
}

export interface TaxDeclaration {
  employeeId: string
  regime: 'New Regime' | 'Old Regime'
  section80C: number
  section80D: number
  hraRent: number
  nps: number
  status: 'Draft' | 'Submitted' | 'Verified'
  note?: string
}

export interface EmployeeBankInfo {
  bankAccount: string
  ifsc: string
  pan: string
  uan: string
}

export type PayrollInputType =
  | 'Bonus'
  | 'Overtime'
  | 'Reimbursement'
  | 'Deduction'
  | 'Incentive'
  | 'Arrears'
  | 'LOP Adj'

export interface PayrollInput {
  id: string
  employeeId: string
  type: PayrollInputType
  reason: string
  quantity: string
  amount: number // INR (negative allowed for Deduction, or stored positive with type)
  status: ApprovalStatus
  date: string
}

export interface AccessRequest {
  id: string
  name: string
  email: string
  provider: string
  device: string
  requestedNote: string
  assignedRole: UserRole | 'pending-readonly'
  status: 'Pending' | 'Approved' | 'Revoked'
  timestamp: string
}

export type IntentType =
  | 'dashboard'
  | 'add-employee'
  | 'search-employee'
  | 'org-tree'
  | 'payroll'
  | 'attendance-leave'
  | 'smart-attendance'
  | 'break-status'
  | 'trust-center'
  | 'assets'
  | 'announcements'
  | 'analytics'
  | 'documents'
  | 'recruitment'
  | 'performance'
  | 'plugins'
  | 'celebrations'
  | 'greeting-settings'
  | 'offboarding'
  | 'governance'
  | 'shifts'
  | 'onboarding'
  | 'helpdesk'
  | 'travel'
  | 'booking'
  | 'lms'
  | 'field-visits'
  | 'canteen'
  | 'branding'
  | 'directory'
  | 'it-access'
  | 'help'
  | 'fallback'

export type AnalyticsTabId =
  | 'ai-center'
  | 'attendance-payroll'
  | 'recruitment'
  | 'predictive'
  | 'reports'

export interface MonthlyHrSnapshot {
  month: string // e.g. 'Jul 2026'
  department: DepartmentName
  branch: string
  headcount: number
  avgAttendancePct: number
  onTimePct: number
  remotePct: number
  lateCount: number
  overtimeHours: number
  grossPayrollINR: number
  bonusINR: number
  deductionsINR: number
  reimbursementsINR: number
  exitsCount: number
  hiresCount: number
}

export type RecruitmentTabId =
  | 'jobs'
  | 'pipeline'
  | 'interviews'
  | 'offers'
  | 'careers'

export interface JobRequisition {
  id: string
  title: string
  department: DepartmentName
  branch: string
  hiringManagerId: string
  recruiterName: string
  openings: number
  priority: 'Normal' | 'High' | 'Critical'
  targetDaysToFill: number
  status: 'Open' | 'On Hold' | 'Closed'
  openedAt: string
  budgetAnnualINR: number
  approvalStatus?: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected'
  publishOnCareers?: boolean
  workMode?: WorkMode
  experienceRange?: string
  employmentType?: 'Full-Time' | 'Intern' | 'Contract'
  skillsRequired?: string[]
  descriptionSummary?: string
  responsibilities?: string[]
  referralBonusNote?: string
  approvedByRole?: UserRole
}

export type CandidateStage =
  | 'Applied'
  | 'Screening'
  | 'Technical Interview'
  | 'HR / Final'
  | 'Offer Extended'
  | 'Hired'
  | 'Declined'
  | 'Rejected'

export type CandidateSource =
  | 'LinkedIn'
  | 'Naukri'
  | 'Referral'
  | 'Careers Page'
  | 'Campus'

export interface CandidateApplication {
  id: string
  requisitionId: string
  name: string
  source: CandidateSource
  stage: CandidateStage
  appliedAt: string
  stageEnteredAt: string
  offerAmountINR?: number
  offeredAt?: string
  hiredAt?: string
  declineReason?: 'Compensation' | 'Competing Offer' | 'Location / Mode' | 'Timeline' | 'Other'
  email?: string
  phoneE164?: string
  currentCity?: string
  experienceYears?: number
  expectedCtcINR?: number
  noticePeriodDays?: number
  portfolioUrl?: string
  resumeFileName?: string
  resumeSummaryText?: string
  skills?: string[]
  referredByEmployeeId?: string
  rejectionReason?: string
  consentAcceptedAt?: string
  privacyNoticeVersion?: string
  statusNote?: string
  convertedEmployeeId?: string
  piiPurgedAt?: string
}

export interface InterviewRound {
  id: string
  candidateId: string
  requisitionId: string
  roundTitle: string
  mode: 'In-Person' | 'Video Call' | 'Phone'
  branch?: string
  meetingLinkOrRoom: string
  scheduledStart: string // ISO string
  durationMinutes: number
  interviewerIds: string[]
  status: 'Scheduled' | 'Completed' | 'No-Show' | 'Cancelled' | 'Rescheduled'
  linkedVisitorPassId?: string
}

export interface InterviewScorecard {
  id: string
  interviewId: string
  candidateId: string
  interviewerId: string
  interviewerName: string
  roleSkills: number
  problemSolving: number
  communication: number
  cultureAdd: number
  recommendation: 'Strong Hire' | 'Hire' | 'Needs Discussion' | 'No Hire'
  strengths: string
  concerns: string
  submittedAt: string
}

export type OfferStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Approved'
  | 'Sent'
  | 'Accepted'
  | 'Declined'
  | 'Expired'
  | 'Withdrawn'

export interface OfferRecord {
  id: string
  candidateId: string
  requisitionId: string
  employmentType: 'Full-Time' | 'Intern' | 'Contract'
  proposedAnnualCtcINR: number
  structureId: string
  joiningDate: string
  offerValidUntil: string
  workMode: WorkMode
  branch: string
  status: OfferStatus
  declineReason?: 'Compensation' | 'Competing Offer' | 'Location / Mode' | 'Timeline' | 'Other'
  linkedIssuedDocId?: string
  approvedByRole?: UserRole
  notes?: string
}

export interface CandidateNote {
  id: string
  candidateId: string
  authorName: string
  authorRole: UserRole
  text: string
  timestamp: string
  visibility: 'HR & Panel' | 'HR Only'
}

export interface RecruitmentSettings {
  candidateRetentionDays: 90 | 180 | 365
  requireScorecardBeforeOffer: boolean
  autoArchiveRejected: boolean
  careersBannerText: string
  candidatePrivacyNotice: string
}

export type ReportDataset =
  | 'employees'
  | 'attendance'
  | 'payroll'
  | 'recruitment'
  | 'leaves'
  | 'assets'
  | 'announcements'

export interface SavedReport {
  id: string
  name: string
  dataset: ReportDataset
  selectedColumns: string[]
  filters: {
    branch: string
    department: string
    status: string
    dateRange: '30D' | '90D' | '6M'
  }
  groupBy?: string
  sortBy?: string
  createdByRole: UserRole
  scheduleLabel?: 'None' | 'Weekly — Monday 9 AM' | 'Monthly — 1st Day'
  pinnedToDashboard: boolean
  createdAt: string
}

export interface AnalyticsQueryRecord {
  id: string
  prompt: string
  title: string
  timestamp: string
}

export type AnnouncementTabId = 'feed' | 'manage' | 'tracking'

export type AnnouncementCategory =
  | 'Company News'
  | 'Policy Update'
  | 'Holiday / Office'
  | 'IT & Security'
  | 'Event'
  | 'Payroll / HR'
  | 'Urgent Alert'

export type AnnouncementPriority = 'Normal' | 'Important' | 'Urgent'
export type AnnouncementStatus = 'Draft' | 'Scheduled' | 'Published' | 'Archived'
export type AnnouncementEmoji = '👍' | '❤️' | '🎉' | '🙏'

export interface Announcement {
  id: string
  title: string
  body: string
  category: AnnouncementCategory
  priority: AnnouncementPriority
  status: AnnouncementStatus
  audienceType: 'Org-Wide' | 'Targeted'
  targetDepartments: string[]
  targetBranches: string[]
  targetRoles: UserRole[]
  authorEmployeeId: string
  authorName: string
  authorRole: UserRole
  pinned: boolean
  requireAcknowledgement: boolean
  allowReactions: boolean
  allowComments: boolean
  publishAt: string
  expiresAt?: string
  attachmentLabel?: string
  internalActionLink?: string
  version: number
  createdAt: string
  updatedAt: string
}

export interface AnnouncementReceipt {
  announcementId: string
  employeeId: string
  readAt?: string
  acknowledgedAt?: string
  acknowledgedVersion?: number
  reminderSentAt?: string
}

export interface AnnouncementReaction {
  announcementId: string
  employeeId: string
  emoji: AnnouncementEmoji
}

export interface AnnouncementComment {
  id: string
  announcementId: string
  employeeId: string
  authorName: string
  authorRole: UserRole
  text: string
  createdAt: string
  isPinnedAnswer?: boolean
}

export type AssetTabId =
  | 'my-assets'
  | 'inventory'
  | 'requests'
  | 'repairs'
  | 'licenses'
  | 'analytics'

export type AssetCategory =
  | 'Laptop'
  | 'Monitor'
  | 'Mobile'
  | 'Peripheral'
  | 'Access Card'
  | 'Furniture'
  | 'Other'

export type AssetStatus =
  | 'In Stock'
  | 'Assigned'
  | 'In Repair'
  | 'Lost / Stolen'
  | 'Retired'

export type AssetCondition = 'New' | 'Good' | 'Fair' | 'Damaged'

export type AssetAckStatus = 'Pending' | 'Acknowledged' | 'Disputed'

export type AssetAccessory =
  | 'Charger'
  | 'Laptop Bag'
  | 'Mouse'
  | 'HDMI Cable'
  | 'Dock'
  | 'USB-C Cable'

export interface AssetItem {
  id: string
  name: string
  category: AssetCategory
  brand: string
  model: string
  serialNumber: string
  specs: string
  status: AssetStatus
  condition: AssetCondition
  branch: string
  purchaseDate: string
  vendor: string
  invoiceNumber: string
  purchaseCostINR: number
  usefulLifeYears: number
  warrantyExpiry: string
  assignedToEmployeeId?: string
  assignedDate?: string
  ackStatus?: AssetAckStatus
  ackNote?: string
  accessoriesIncluded: AssetAccessory[]
  lastAuditedAt?: string
  notes?: string
}

export interface AssetHistoryEvent {
  id: string
  assetId: string
  action: string
  employeeId?: string
  actorRole: UserRole
  condition: AssetCondition
  accessoriesReturned?: AssetAccessory[]
  damageFlag: boolean
  note: string
  timestamp: string
}

export type AssetRequestType =
  | 'New Asset'
  | 'Replacement'
  | 'Accessory'
  | 'Repair / Issue'
  | 'Software License'

export type AssetRequestStatus =
  | 'Pending Manager'
  | 'Pending HR'
  | 'Pending IT'
  | 'Approved'
  | 'Fulfilled'
  | 'Rejected'

export interface AssetRequest {
  id: string
  employeeId: string
  type: AssetRequestType
  category: AssetCategory
  itemLabel: string
  priority: 'Low' | 'Medium' | 'High'
  reason: string
  relatedAssetId?: string
  status: AssetRequestStatus
  createdAt: string
  updatedAt: string
  resolutionNote?: string
}

export type MaintenanceStatus =
  | 'Open'
  | 'Sent to Vendor'
  | 'In Repair'
  | 'Ready'
  | 'Closed'

export interface MaintenanceTicket {
  id: string
  assetId: string
  reportedByEmployeeId: string
  issueSummary: string
  vendorName: string
  estimatedCostINR: number
  expectedReturnDate: string
  status: MaintenanceStatus
  createdAt: string
  resolutionNote?: string
}

export interface SoftwareLicense {
  id: string
  name: string
  vendor: string
  billingCycle: 'Monthly' | 'Annual'
  costPerSeatINR: number
  totalSeats: number
  assignedEmployeeIds: string[]
  renewalDate: string
  ownerTeam: string
}

export type TrustTabId = 'security' | 'privacy' | 'terms' | 'controls'

export interface UserConsentState {
  punchLocationConsent: boolean
  voiceInputConsent: boolean
  updatedAt: string
}

export type PrivacyRequestType =
  | 'Access Copy'
  | 'Correct Record'
  | 'Withdraw Consent'
  | 'Delete Account Data'
  | 'Raise Grievance'

export interface PrivacyRequest {
  id: string
  employeeId: string
  type: PrivacyRequestType
  message: string
  status: 'Submitted' | 'Reviewed' | 'Resolved'
  createdAt: string
}

export interface SecurityAuditEvent {
  id: string
  actorName: string
  actorRole: UserRole
  action: string
  detail: string
  timestamp: string
}

export type SmartAttendanceTab = 'punch' | 'logs' | 'locations'

export interface OfficeGeofence {
  id: string
  name: string
  latitude: number
  longitude: number
  radiusMeters: number
  allowRemote: boolean
}

export interface FaceEnrollment {
  employeeId: string
  templateId: string
  referenceDataUrl: string
  signature: number[]
  enrolledAt: string
}

export type AttendancePunchType = 'check-in' | 'check-out'
export type AttendanceLocationStatus = 'inside' | 'outside' | 'remote' | 'low-accuracy' | 'demo'

export interface AttendancePunch {
  id: string
  employeeId: string
  type: AttendancePunchType
  timestamp: string
  isoTime: string
  snapshotDataUrl: string
  faceStatus: 'verified' | 'simulated' | 'mismatch' | 'enrolled'
  verificationMode: 'prototype-local' | 'demo-simulation' | 'backend-adapter'
  latitude: number | null
  longitude: number | null
  accuracyMeters: number | null
  distanceMeters: number | null
  branchName: string
  locationStatus: AttendanceLocationStatus
  note?: string
  approvalStatus: ApprovalStatus
  frontCamera: boolean
  faceCentered: boolean
}

export type DocumentsSuiteTabId = 'letters' | 'id-cards' | 'templates' | 'register'

export type DocumentCategory =
  | 'Onboarding'
  | 'Employment'
  | 'Compensation'
  | 'Exit'
  | 'Compliance'
  | 'General'

export type DocumentType =
  | 'Offer Letter'
  | 'Appointment Letter'
  | 'Internship Offer'
  | 'Internship Completion'
  | 'Confirmation Letter'
  | 'Salary Revision / Increment'
  | 'Promotion Letter'
  | 'Experience Certificate'
  | 'Relieving Letter'
  | 'Warning / Show-Cause'
  | 'Address Proof / Verification'
  | 'NOC'
  | 'Appreciation Certificate'
  | 'Custom'

export type LetterheadHeaderStyle = 'Minimal Line' | 'Split Executive' | 'Top Band'

export interface LetterheadConfig {
  companyName: string
  tagline: string
  addressLine: string
  email: string
  phone: string
  website: string
  registrationLine: string
  logoDataUrl?: string
  sealDataUrl?: string
  useGeneratedSeal: boolean
  signatoryName: string
  signatoryTitle: string
  signatoryImageDataUrl?: string
  refPrefix: string
  paperSize: 'A4' | 'Letter'
  headerStyle: LetterheadHeaderStyle
  showFooterPageNumbers: boolean
}

export interface DocumentTemplate {
  id: string
  name: string
  type: DocumentType
  category: DocumentCategory
  subjectLine: string
  bodyTemplate: string
  includeCompensationTable: boolean
  includeSignatureBlock: boolean
  includeSeal: boolean
  defaultConfidential: boolean
  isBuiltIn: boolean
  updatedAt: string
}

export type IssuedDocumentStatus =
  | 'Draft'
  | 'Pending Approval'
  | 'Issued'
  | 'Revoked'
  | 'Expired'

export interface CompensationBreakupRow {
  label: string
  monthlyINR: number
  annualINR: number
}

export interface IssuedDocument {
  id: string
  refNumber: string
  templateId: string
  documentType: DocumentType
  employeeId: string
  recipientName: string
  recipientEmail?: string
  recipientDesignation?: string
  recipientDepartment?: string
  title: string
  subjectLine: string
  resolvedBody: string
  compensationSnapshot?: CompensationBreakupRow[]
  includeSignatureBlock: boolean
  includeSeal: boolean
  showDraftWatermark?: boolean
  status: IssuedDocumentStatus
  effectiveDate: string
  issuedDate?: string
  expiryDate?: string
  createdByRole: UserRole
  approvedByRole?: UserRole
  confidential: boolean
  version: number
  notes?: string
  revokeReason?: string
  createdAt: string
}

export type IdCardType = 'EMPLOYEE' | 'INTERN' | 'CONTRACTOR' | 'TEMP BADGE'
export type IdCardOrientation = 'portrait' | 'landscape'
export type IdCardThemePreset =
  | 'minimal-white'
  | 'harchiq-blue'
  | 'charcoal-dark'
  | 'slate-split'
export type IdCardStatus = 'Draft' | 'Active' | 'Revoked' | 'Lost' | 'Expired'

export interface EmployeeIdCard {
  id: string
  employeeId: string
  cardNumber: string
  cardType: IdCardType
  orientation: IdCardOrientation
  themePreset: IdCardThemePreset
  photoDataUrl?: string
  photoZoom?: number
  photoFocusY?: number
  bloodGroup?: string
  showBloodGroup: boolean
  emergencyContactName?: string
  emergencyContactPhone?: string
  showEmergencyContact: boolean
  returnNote?: string
  accessCardAssetId?: string
  validFrom: string
  validThru: string
  status: IdCardStatus
  version: number
  issuedAt?: string
  revokeReason?: string
}

export type DocumentRequestType =
  | 'Address Proof'
  | 'NOC'
  | 'Experience Letter'
  | 'Offer Copy'
  | 'ID Card Replacement'
  | 'Custom'

export type DocumentRequestStatus = 'Pending' | 'In Progress' | 'Issued' | 'Rejected'

export interface DocumentRequest {
  id: string
  employeeId: string
  requestedType: DocumentRequestType
  purposeNote: string
  includeSalaryFlag: boolean
  urgency: 'Normal' | 'Urgent'
  status: DocumentRequestStatus
  linkedIssuedDocId?: string
  resolutionNote?: string
  createdAt: string
  updatedAt: string
}

export type GreetingLanguage = 'en-IN' | 'hinglish' | 'hi-IN'
export type GreetingTone = 'calm' | 'warm' | 'direct'

export interface GreetingPreferences {
  displayNameOverride?: string
  language: GreetingLanguage
  tone: GreetingTone
  showWorkContext: boolean
  showOccasions: boolean
  speakOnVoiceOpen: boolean
  allowSubtleEmoji: boolean
}

export interface OfficeOccasion {
  id: string
  title: string
  monthDay: string // MM-DD
  greetings: {
    enIN: string
    hinglish: string
    hiIN: string
  }
  active: boolean
  isCompanyCustom: boolean
}

export interface OrgGreetingBannerNote {
  message: string
  startsAt: string
  expiresAt: string
  active: boolean
  updatedByRole: UserRole
}

export type OffboardingTabId =
  | 'active'
  | 'resignations'
  | 'clearances'
  | 'survey'
  | 'policies'

export type ExitInitiationType =
  | 'Voluntary Resignation'
  | 'Contract End'
  | 'Involuntary / Termination'
  | 'Mutual Separation'
  | 'Retirement'
  | 'Absconding'

export type ExitStatus =
  | 'Draft'
  | 'Pending Manager'
  | 'Pending HR'
  | 'Notice Period'
  | 'Clearance Pending'
  | 'Ready for FnF'
  | 'Exited / Alumni'
  | 'Withdrawn'
  | 'On Hold'

export type ClearanceDepartment =
  | 'IT & Security'
  | 'Assets'
  | 'Manager / KT'
  | 'Finance'
  | 'HR & Admin'

export interface ExitCase {
  id: string
  employeeId: string
  initiationType: ExitInitiationType
  confidential: boolean
  reasonCategory:
    | 'Career Growth'
    | 'Compensation'
    | 'Relocation'
    | 'Higher Studies'
    | 'Work-Life / Personal'
    | 'Role Fit'
    | 'Contract Complete'
    | 'Policy / Performance'
    | 'Other'
  reasonNote: string
  resignationDate: string
  policyNoticeDays: number
  proposedLastWorkingDay: string
  approvedLastWorkingDay?: string
  earlyReleaseRequested: boolean
  earlyReleaseReason?: string
  buyoutDaysProposed?: number
  buyoutDecision?: 'Pending' | 'Waived' | 'Recovery Approved' | 'Served Full'
  status: ExitStatus
  rehireEligible?: 'Yes' | 'Review Required' | 'No'
  backfillRequested: boolean
  linkedRequisitionId?: string
  linkedFnfId?: string
  linkedRelievingDocId?: string
  linkedExperienceDocId?: string
  farewellConsent: boolean
  alumniOptIn: boolean
  personalEmail?: string
  personalPhoneE164?: string
  linkedInUrl?: string
  newManagerForReportsId?: string
  exitCompletedAt?: string
  retentionNotes?: string[]
}

export interface ClearanceTask {
  id: string
  exitCaseId: string
  department: ClearanceDepartment
  title: string
  description: string
  ownerRole: 'it-admin' | 'manager' | 'hr-admin' | 'employee'
  dueDate: string
  status: 'Pending' | 'In Progress' | 'Completed' | 'Waived' | 'Blocked'
  mandatory: boolean
  linkedModule?:
    | 'assets'
    | 'licenses'
    | 'sso'
    | 'id-card'
    | 'face-enrollment'
    | 'org-tree'
    | 'okrs'
    | 'reimbursements'
    | 'fnf'
    | 'documents'
    | 'exit-survey'
  completedByRole?: UserRole
  completedAt?: string
  note?: string
}

export interface ExitInterviewResponse {
  id: string
  exitCaseId: string
  employeeId: string
  department: DepartmentName
  mode: 'Self-Survey' | 'HR Call Notes'
  primaryReason: string
  ratings: {
    roleClarity: number
    managerSupport: number
    growthOpportunities: number
    compensationFairness: number
    workEnvironment: number
  }
  wouldRecommend: 'Yes' | 'Maybe' | 'No'
  wouldRejoin: 'Yes' | 'Maybe' | 'No'
  enjoyedMost: string
  couldImprove: string
  submittedAt: string
}

export interface ClearanceTaskTemplate {
  id: string
  department: ClearanceDepartment
  title: string
  description: string
  ownerRole: 'it-admin' | 'manager' | 'hr-admin' | 'employee'
  mandatory: boolean
}

export interface OffboardingPolicyConfig {
  defaultNoticeDaysProbation: number
  defaultNoticeDaysConfirmed: number
  defaultNoticeDaysLeadership: number
  allowEarlyReleaseRequest: boolean
  alumniOptInDefault: boolean
  postExitDataAccessDays: number
  exitSurveyAnonymityThreshold: number
  defaultTaskTemplates: ClearanceTaskTemplate[]
}

export type GovernanceTabId =
  | 'culture'
  | 'policies'
  | 'posh'
  | 'grievance'
  | 'surveys'

export interface CultureProfile {
  mission: string
  vision: string
  deiCommitment: string
  wellnessNote: string
  values: {
    tag: KudosValueTag
    description: string
    behaviors: string[]
  }[]
}

export interface HandbookChapter {
  id: string
  order: number
  title: string
  summary: string
  body: string
  lastUpdated: string
  version: number
}

export type PolicyCategory =
  | 'POSH & Safety'
  | 'Code of Conduct'
  | 'InfoSec & Data'
  | 'Leave & Work Mode'
  | 'Travel & Ethics'
  | 'DE&I'

export interface GovernancePolicy {
  id: string
  title: string
  category: PolicyCategory
  version: number
  effectiveDate: string
  reviewDueDate: string
  mandatory: boolean
  status: 'Draft' | 'Pending Approval' | 'Published' | 'Archived'
  summary: string
  body: string
  requiresReAckOnBump: boolean
  ownerRole: UserRole
}

export interface PolicyAcknowledgement {
  policyId: string
  employeeId: string
  version: number
  acknowledgedAt: string
}

export interface TrainingQuizQuestion {
  id: string
  prompt: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface ComplianceTraining {
  id: string
  title: string
  category: 'POSH Awareness' | 'Code of Conduct' | 'Information Security' | 'Manager Respect Training'
  durationMinutes: number
  passScorePct: number
  mandatory: boolean
  dueDate: string
  slides: { title: string; content: string }[]
  questions: TrainingQuizQuestion[]
}

export interface TrainingCompletion {
  trainingId: string
  employeeId: string
  scorePct: number
  passed: boolean
  completedAt: string
  certificateCode: string
}

export interface IcMember {
  id: string
  name: string
  icRole: 'Presiding Officer' | 'Internal Member' | 'External Member'
  email: string
  organizationNote: string
  termStart: string
  termEnd: string
}

export interface IcCommitteeConfig {
  members: IcMember[]
  minEmployeesForIC: number
  filingWindowMonths: number
  inquiryDaysTarget: number
  actionDaysTarget: number
  districtOfficerName: string
  annualReportDueLabel: string
}

export interface PoshCaseRecord {
  id: string
  submittedAt: string
  isAnonymousGuidanceOnly: boolean
  complainantRef: string
  respondentRef: string
  incidentDate: string
  incidentLocation: string
  description: string
  requestedInterimSupport: string[]
  conciliationRequested: boolean
  status:
    | 'Received'
    | 'IC Review'
    | 'Interim Action'
    | 'Inquiry In Progress'
    | 'Report Issued'
    | 'Action Tracked'
    | 'Closed'
  targetInquiryDueDate: string
  confidentialNotes: { id: string; authorIcRole: string; text: string; timestamp: string }[]
  outcomeCategory?:
    | 'Substantiated'
    | 'Unsubstantiated'
    | 'Resolved via Conciliation'
    | 'Withdrawn'
    | 'Guidance Only'
  nonRetaliationFlag: boolean
}

export interface GrievanceTicket {
  id: string
  trackingCode: string
  isAnonymous: boolean
  employeeId?: string
  category:
    | 'Workplace Conflict'
    | 'Fairness / Bias'
    | 'Payroll / Expense Concern'
    | 'Safety Issue'
    | 'Ethics / Fraud'
    | 'Manager Concern'
    | 'Other'
  severity: 'Low' | 'Medium' | 'High'
  subject: string
  description: string
  status: 'Submitted' | 'Under Review' | 'Awaiting Info' | 'Resolved' | 'Closed'
  slaDueDate: string
  messages: { id: string; sender: 'Reporter' | 'Ethics Desk'; text: string; timestamp: string }[]
  resolutionSummary?: string
  createdAt: string
  updatedAt: string
}

export interface ConflictOfInterestRecord {
  id: string
  employeeId: string
  disclosureType:
    | 'None to Declare'
    | 'Outside Work / Advisory'
    | 'Vendor / Relative Relationship'
    | 'Gift / Hospitality'
    | 'Other'
  description: string
  year: number
  status: 'Declared' | 'Under Review' | 'Cleared' | 'Mitigation Required'
  submittedAt: string
}

export interface PulseResponse {
  surveyId: string
  department: DepartmentName
  enps: number
  safety: number
  belonging: number
  comment?: string
  submittedAt: string
}

export interface PulseSurvey {
  id: string
  title: string
  status: 'Draft' | 'Active' | 'Closed'
  opensAt: string
  closesAt: string
  anonymityThreshold: number
  responses: PulseResponse[]
}

export interface ComplianceCalendarItem {
  id: string
  title: string
  category: 'POSH' | 'Policy' | 'Training' | 'Survey' | 'Audit'
  dueDate: string
  recurrence: 'Annual' | 'Semi-Annual' | 'Quarterly' | 'One-Time'
  ownerRole: UserRole
  status: 'Upcoming' | 'In Progress' | 'Done' | 'Overdue'
  notes: string
}

export type ShiftTabId =
  | 'my-schedule'
  | 'roster'
  | 'swaps'
  | 'approvals'
  | 'rules'

export interface ShiftTemplate {
  id: string
  name: string
  shortLabel: string
  startTime: string // HH:mm
  endTime: string // HH:mm
  graceMinutes: number
  unpaidBreakMinutes: number
  isNightShift: boolean
  overtimeMultiplierNote: string
}

export interface ProjectItem {
  id: string
  name: string
  clientLabel: string
  billableDefault: boolean
  active: boolean
}

export interface RosterAssignment {
  id: string
  employeeId: string
  date: string // YYYY-MM-DD
  shiftTemplateId: string // or 'OFF'
}

export interface ShiftSwapRequest {
  id: string
  requesterEmployeeId: string
  peerEmployeeId: string
  date: string
  requesterShiftId: string
  peerShiftId: string
  reason: string
  status: 'Pending Peer' | 'Pending Manager' | 'Approved' | 'Rejected'
  createdAt: string
}

export interface TimesheetRow {
  id: string
  projectId: string
  taskLabel: string
  billable: boolean
  hoursMonSun: [number, number, number, number, number, number, number]
}

export interface WeeklyTimesheet {
  id: string
  employeeId: string
  weekStart: string
  status: 'Draft' | 'Submitted' | 'Approved' | 'Returned'
  rows: TimesheetRow[]
  note?: string
  submittedAt?: string
}

export type OnboardingTabId =
  | 'journeys'
  | 'portal'
  | 'checklists'
  | 'bgv'
  | 'templates'

export type OnboardingStage =
  | 'Pre-Boarding'
  | 'Day 1'
  | 'First 30 Days'
  | '60/90-Day Review'

export type OnboardingTeamGroup =
  | 'HR Ops'
  | 'IT & Access'
  | 'Assets'
  | 'Manager / Buddy'
  | 'New Joiner'

export interface OnboardingTask {
  id: string
  journeyId: string
  group: OnboardingTeamGroup
  title: string
  dayOffset: number // -7, -1, 0, +7, +30, +60, +90
  status: 'Pending' | 'In Progress' | 'Done'
  linkedPrompt?: string
  linkedLabel?: string
}

export interface BgvCheckItem {
  id: string
  journeyId: string
  checkType: 'Identity' | 'Education' | 'Employment History' | 'Reference Check'
  status: 'Not Started' | 'In Progress' | 'Cleared' | 'Discrepancy' | 'Waived'
  vendorNote: string
  consentTimestamp?: string
  updatedAt: string
}

export interface OnboardingJourney {
  id: string
  employeeId: string
  name: string
  designation: string
  department: DepartmentName
  branch: string
  joiningDate: string
  stage: OnboardingStage
  buddyName: string
  bgvStatus: 'Not Started' | 'In Progress' | 'Cleared' | 'Discrepancy'
  consentGiven: boolean
  docsSubmitted: string[]
}

export interface OnboardingTemplate {
  id: string
  name: string
  description: string
  tasks: {
    group: OnboardingTeamGroup
    title: string
    dayOffset: number
  }[]
}

export type HelpdeskTabId = 'my-tickets' | 'queue' | 'kb' | 'sla'

export type HelpdeskCategory =
  | 'HR & Policy'
  | 'Payroll & Tax'
  | 'Attendance & Leave'
  | 'IT & Hardware'
  | 'Access & SSO'
  | 'Workplace / Admin'

export type HelpdeskPriority = 'Low' | 'Medium' | 'High' | 'Urgent'

export type HelpdeskStatus =
  | 'Open'
  | 'In Progress'
  | 'Awaiting Requester'
  | 'Resolved'
  | 'Closed'

export interface HelpdeskComment {
  id: string
  authorName: string
  authorRole: UserRole
  body: string
  isInternalNote: boolean
  timestamp: string
}

export interface HelpdeskTicket {
  id: string
  subject: string
  description: string
  category: HelpdeskCategory
  priority: HelpdeskPriority
  status: HelpdeskStatus
  requesterId: string
  requesterName: string
  requesterDept: DepartmentName
  assignedToName?: string
  assignedToRole?: UserRole
  linkedAssetId?: string
  linkedPayslipPeriod?: string
  attachmentLabel?: string
  createdAt: string // ISO string
  firstResponseAt?: string // ISO string
  resolvedAt?: string // ISO string
  escalated?: boolean
  csatRating?: number // 1-5
  csatFeedback?: string
  comments: HelpdeskComment[]
}

export interface HelpdeskKbArticle {
  id: string
  title: string
  category: HelpdeskCategory
  summary: string
  answer: string
  tags: string[]
  helpfulYes: number
  helpfulNo: number
  updatedAt: string
}

export interface HelpdeskSlaPolicy {
  priority: HelpdeskPriority
  firstResponseBusinessHours: number
  resolutionBusinessHours: number
}

export interface HelpdeskCannedReply {
  id: string
  title: string
  category: HelpdeskCategory | 'General'
  body: string
}

export type TravelTabId =
  | 'my-trips'
  | 'approvals'
  | 'advances'
  | 'policies'
  | 'analytics'

export type TravelLegMode = 'Flight' | 'Train' | 'Bus' | 'Cab' | 'Hotel'
export type TravelCityTier = 'Tier 1 Metro' | 'Tier 2 / Jaipur' | 'Other'
export type TravelExpenseCategory =
  | 'Flight / Train'
  | 'Hotel'
  | 'Meals / Per-Diem'
  | 'Local Cab'
  | 'Mileage / Fuel'
  | 'Misc'

export type TravelTripStatus =
  | 'Pending Manager'
  | 'Pending HR/Finance'
  | 'Pending Executive'
  | 'Approved'
  | 'Revision Requested'
  | 'Rejected'
  | 'Settled'

export interface TravelLeg {
  id: string
  mode: TravelLegMode
  date: string
  from: string
  to: string
  estimatedCostINR: number
}

export interface TravelExpenseLine {
  id: string
  category: TravelExpenseCategory
  cityTier: TravelCityTier
  date: string
  merchant: string
  amountINR: number
  receiptLabel?: string
  isMileage?: boolean
  vehicleType?: 'Two-Wheeler' | 'Four-Wheeler'
  km?: number
  outOfPolicy?: boolean
  justification?: string
}

export interface TravelTripRequest {
  id: string
  title: string
  purpose: string
  costCenter: string
  employeeId: string
  employeeName: string
  department: DepartmentName
  status: TravelTripStatus
  legs: TravelLeg[]
  expenseLines: TravelExpenseLine[]
  advanceRequestedINR: number
  advanceIssuedINR: number
  advanceUtr?: string
  advanceDisbursedAt?: string
  reviewNote?: string
  pushedToPayroll?: boolean
  createdAt: string
}

export interface TravelPolicyConfig {
  perDiemByTier: Record<TravelCityTier, number>
  hotelCapByTier: Record<TravelCityTier, number>
  mileageRateTwoWheeler: number
  mileageRateFourWheeler: number
  executiveThresholdINR: number
}

export type WorkplaceBookingTabId = 'book' | 'my-bookings' | 'timeline' | 'admin'
export type SpaceType = 'Conference Room' | 'Hot Desk' | 'Parking Slot'

export interface WorkplaceResource {
  id: string
  name: string
  type: SpaceType
  branch: 'Jaipur HQ' | 'Bengaluru Hub'
  zone: string
  capacity?: number
  amenities: string[]
  maintenance?: boolean
}

export interface SpaceBooking {
  id: string
  resourceId: string
  resourceName: string
  spaceType: SpaceType
  branch: 'Jaipur HQ' | 'Bengaluru Hub'
  employeeId: string
  employeeName: string
  date: string // YYYY-MM-DD
  startTime: string // HH:MM
  endTime: string // HH:MM
  fullDay?: boolean
  purpose: string
  linkedVisitorRef?: string
  linkedInterviewRef?: string
  checkedIn?: boolean
  status: 'Confirmed' | 'Checked In' | 'Cancelled'
  createdAt: string
}

export type LmsTabId = 'catalog' | 'skills' | 'certifications' | 'paths' | 'budget'
export type LmsCategory =
  | 'Engineering & AI'
  | 'Product & Design'
  | 'HR Ops'
  | 'Sales & Growth'
  | 'Leadership'
  | 'Soft Skills'

export interface LmsCourse {
  id: string
  title: string
  category: LmsCategory
  durationHrs: number
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  format: 'Video Link' | 'Reading Deck' | 'Workshop' | 'External Course'
  skillIds: string[]
  checkpoints: string[]
  summary: string
}

export interface LmsEnrollment {
  courseId: string
  employeeId: string
  completedCheckpoints: number[]
  enrolledAt: string
}

export interface SkillDefinition {
  id: string
  name: string
  department: DepartmentName
  targetLevel: 1 | 2 | 3 | 4
  recommendedCourseId?: string
}

export interface EmployeeSkillRating {
  employeeId: string
  employeeName: string
  skillId: string
  level: 1 | 2 | 3 | 4
  verified: boolean
  updatedAt: string
}

export interface EmployeeCertification {
  id: string
  employeeId: string
  employeeName: string
  name: string
  issuer: string
  credentialId: string
  issueDate: string
  expiryDate?: string
  proofStub?: string
  verified: boolean
}

export interface LearningPath {
  id: string
  title: string
  description: string
  targetRole: string
  courseIds: string[]
}

export interface LearningStipendRequest {
  id: string
  employeeId: string
  employeeName: string
  courseTitle: string
  provider: string
  amountINR: number
  status: 'Pending Manager' | 'Approved' | 'Rejected'
  requestedAt: string
}

export type FieldVisitsTabId = 'visits' | 'clients' | 'route' | 'claims' | 'analytics'
export type VisitOutcome =
  | 'Interested'
  | 'Follow-Up Scheduled'
  | 'Proposal Sent'
  | 'Closed Won'
  | 'Support Resolved'
  | 'Not Available'

export type FieldVisitStatus = 'Upcoming' | 'Checked In' | 'Completed'

export interface FieldClient {
  id: string
  company: string
  contactPerson: string
  phone: string
  areaCity: string
  lastVisitDate?: string
  assignedRep: string
  status: 'Active' | 'Prospect' | 'Inactive'
}

export interface FieldVisit {
  id: string
  clientId: string
  clientName: string
  areaCity: string
  repId: string
  repName: string
  date: string // YYYY-MM-DD
  status: FieldVisitStatus
  checkInTime?: string // HH:MM
  checkOutTime?: string // HH:MM
  lat?: number
  lng?: number
  accuracyM?: number
  locationLabel?: string
  simulated?: boolean
  photoSkipped?: boolean
  outcome?: VisitOutcome
  notes?: string
  nextFollowUpDate?: string
  claimPushed?: boolean
}

export type CanteenTabId = 'meals' | 'events' | 'passes' | 'vendor'
export type DietaryTag = 'Veg' | 'Jain' | 'Vegan' | 'Gluten-Free'
export type MealSlot = 'Breakfast' | 'Lunch' | 'Evening Snack'

export interface MealMenuItem {
  id: string
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'
  slot: MealSlot
  dish: string
  dietaryTags: DietaryTag[]
}

export interface MealOptIn {
  id: string
  menuItemId: string
  employeeId: string
  employeeName: string
  date: string
  dietaryPref: DietaryTag
  guestMeal: boolean
  status: 'Active' | 'Redeemed' | 'Opted Out'
  allergyNote?: string
}

export interface OfficeEvent {
  id: string
  title: string
  category: 'Townhall' | 'Annual Offsite' | 'Festival Lunch' | 'Workshop' | 'Team Dinner'
  date: string
  time: string
  venue: string
  capacity: number
  description: string
}

export interface EventRsvp {
  eventId: string
  employeeId: string
  employeeName: string
  response: 'Going' | 'Maybe' | 'Not Going' | 'Waitlist'
  mealChoice: DietaryTag
  plusOne: boolean
}

export interface CanteenBillingConfig {
  mealRateINR: number
  companySubsidyPct: number
  cutoffHHMM: string
}

export type AppearanceMode = 'light' | 'dark' | 'system'
export type BrandRadiusMode = 'sharp' | 'rounded' | 'pill'
export type BrandDensityMode = 'comfortable' | 'compact'

export interface BrandConfig {
  presetId: 'ofc360' | 'harchiq' | 'custom'
  brandName: string
  monogram: string
  tagline: string
  subdomainSlug: string
  primaryColor: string
  radiusMode: BrandRadiusMode
  densityMode: BrandDensityMode
  showPoweredBy: boolean
  logoDataUrl?: string
}

export type PluginId =
  | 'payroll'
  | 'assets'
  | 'analytics'
  | 'documents'
  | 'recruitment'
  | 'performance'
  | 'offboarding'
  | 'governance'
  | 'shifts'
  | 'onboarding'
  | 'helpdesk'
  | 'travel'
  | 'booking'
  | 'lms'
  | 'field-visits'
  | 'canteen'
  | 'attendance-leave'
  | 'announcements'
  | 'it-access'

export type PerformanceTabId = 'goals' | 'appraisals' | 'feedback' | 'one-on-ones' | 'calibration'

export interface PerformanceCycle {
  id: string
  label: string
  kind: 'OKR' | 'Appraisal' | 'Both'
  startDate: string
  endDate: string
  selfReviewDue: string
  managerReviewDue: string
  calibrationDue: string
  goalWeightPct: number
  competencyWeightPct: number
  status: 'Draft' | 'Active' | 'In Calibration' | 'Finalized' | 'Locked'
  include360: boolean
  ratingScaleLabels: Record<number, string>
}

export type KeyResultConfidence = 'On Track' | 'At Risk' | 'Off Track'

export interface KeyResultCheckIn {
  id: string
  previousVal: number
  newVal: number
  confidence: KeyResultConfidence
  note: string
  authorName: string
  timestamp: string
}

export interface KeyResult {
  id: string
  objectiveId: string
  title: string
  metricType: 'Percent' | 'Number' | 'CurrencyINR' | 'Boolean'
  startValue: number
  targetValue: number
  currentValue: number
  unitLabel?: string
  weightPct?: number
  confidence: KeyResultConfidence
  lastCheckInAt?: string
  checkIns: KeyResultCheckIn[]
}

export interface Objective {
  id: string
  cycleId: string
  level: 'Company' | 'Department' | 'Individual'
  ownerEmployeeId?: string
  department?: DepartmentName
  parentObjectiveId?: string
  title: string
  description: string
  status: 'Draft' | 'Active' | 'Completed' | 'Archived'
  createdAt: string
}

export interface CompetencyTemplate {
  id: string
  name: string
  description: string
}

export type ReviewStatus =
  | 'Not Started'
  | 'Self-Review Draft'
  | 'Self-Review Submitted'
  | 'Manager Review Submitted'
  | 'Calibrated'
  | 'Finalized & Shared'

export interface PerformanceReview {
  id: string
  cycleId: string
  employeeId: string
  managerId: string
  status: ReviewStatus
  goalScoreAuto: number
  goalScoreOverride?: number
  selfCompetencyRatings: Record<string, number>
  selfSummary: string
  selfWins: string
  selfGrowthGoals: string
  selfSubmittedAt?: string
  managerCompetencyRatings: Record<string, number>
  managerSummary: string
  managerStrengths: string
  managerFocusAreas: string
  recommendedAction: 'None' | 'Increment Review' | 'Promotion Review' | 'Role Growth' | 'Coaching / PIP'
  managerSubmittedAt?: string
  calibratedRating?: number
  potentialLevel?: 'Low' | 'Moderate' | 'High'
  calibrationNote?: string
  calibrationHistory: {
    previousRating: number
    newRating: number
    actorRole: UserRole
    reason: string
    timestamp: string
  }[]
  employeeAcknowledgedAt?: string
  employeeAckComment?: string
  linkedRevisionId?: string
}

export interface FeedbackRequest {
  id: string
  cycleId: string
  subjectEmployeeId: string
  requestedByEmployeeId: string
  reviewerIds: string[]
  relationship: 'Peer' | 'Upward' | 'Cross-Functional'
  anonymousToSubject: boolean
  dueDate: string
  status: 'Open' | 'Closed'
}

export interface FeedbackResponse {
  id: string
  requestId: string
  reviewerId: string
  ratings: {
    collaboration: number
    execution: number
    clarity: number
  }
  continueDoing: string
  improveNext: string
  submittedAt: string
}

export type KudosValueTag =
  | 'Ownership'
  | 'Teamwork'
  | 'Customer First'
  | 'Craft'
  | 'Speed & Clarity'

export interface KudosPost {
  id: string
  fromEmployeeId: string
  toEmployeeId: string
  valueTag: KudosValueTag
  message: string
  createdAt: string
  reactions: { employeeId: string; emoji: string }[]
  linkedCertDocId?: string
}

export interface OneOnOneMeeting {
  id: string
  managerId: string
  employeeId: string
  title: string
  scheduledAt: string
  durationMinutes: number
  status: 'Scheduled' | 'Completed' | 'Cancelled'
  employeePulse?: number
  sharedAgenda: { id: string; text: string; authorName: string; resolved: boolean }[]
  actionItems: {
    id: string
    text: string
    owner: 'manager' | 'employee'
    dueDate: string
    done: boolean
  }[]
  sharedSummary?: string
  managerPrivateNote?: string
}

export interface PipMilestone {
  id: string
  area: string
  measurableGoal: string
  targetDate: string
  supportProvided: string
  status: 'Pending' | 'In Progress' | 'Met' | 'Needs Focus'
  managerNote?: string
}

export interface ImprovementPlan {
  id: string
  employeeId: string
  managerId: string
  status: 'Draft' | 'Pending HR Approval' | 'Active' | 'On Track' | 'Completed' | 'Extended'
  startDate: string
  durationDays: 30 | 60 | 90
  supportSummary: string
  milestones: PipMilestone[]
  checkIns: { id: string; date: string; summary: string; authorRole: UserRole }[]
  employeeAckAt?: string
  employeeResponseNote?: string
  linkedDocId?: string
}

export interface ChatMessage {
  id: string
  sender: 'user' | 'assistant'
  text: string
  timestamp: string
  source?: 'text' | 'voice'
  intent?: IntentType
  initialTab?: SmartAttendanceTab
  trustTab?: TrustTabId
  assetTab?: AssetTabId
  announcementTab?: AnnouncementTabId
  announcementFilter?: 'all' | 'unread' | 'needs-ack' | 'pinned'
  analyticsTab?: AnalyticsTabId
  analyticsQuery?: string
  payrollTab?: PayrollSuiteTabId
  payrollSubTab?: string
  documentTab?: DocumentsSuiteTabId
  documentSubView?: 'issued' | 'requests' | 'verify'
  preselectedDocType?: DocumentType
  recruitmentTab?: RecruitmentTabId
  recruitmentOpenCreate?: boolean
  performanceTab?: PerformanceTabId
  performanceScope?: 'my' | 'team' | 'department' | 'company'
  offboardingTab?: OffboardingTabId
  governanceTab?: GovernanceTabId
  leaveTab?: LeaveSuiteTabId
  shiftTab?: ShiftTabId
  onboardingTab?: OnboardingTabId
  helpdeskTab?: HelpdeskTabId
  travelTab?: TravelTabId
  bookingTab?: WorkplaceBookingTabId
  lmsTab?: LmsTabId
  fieldVisitsTab?: FieldVisitsTabId
  canteenTab?: CanteenTabId
  pocsoNote?: boolean
  preselectedEmployeeId?: string
  linkedRequestId?: string
  openAddAssetModal?: boolean
  query?: string
  matchedEmployeeId?: string
  matchedEmployeeIds?: string[]
  followUps?: string[]
  thought?: string
  createdEmployeeId?: string
  isAccessRestricted?: boolean
  restrictedFeature?: string
  restrictedRequiredRoles?: UserRole[]
}

export type BreakType = 'Short Break' | 'Tea' | 'Lunch'

export interface BreakLogEntry {
  id: string
  employeeId: string
  employeeName: string
  department: string
  date: string
  startTime: string
  startIso: string
  endTime?: string
  endIso?: string
  durationMinutes?: number
  breakType: BreakType
}
