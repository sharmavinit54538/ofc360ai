import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { loadCompanySetup, loadSession } from '../lib/authStore'
import type {
  AccessRequest,
  Announcement,
  AnnouncementComment,
  AnnouncementEmoji,
  AnnouncementReaction,
  AnnouncementReceipt,
  AnalyticsQueryRecord,
  ApprovalStatus,
  AssetAccessory,
  AssetCategory,
  AssetCondition,
  AssetHistoryEvent,
  AssetItem,
  AssetRequest,
  AssetRequestStatus,
  AssetRequestType,
  AssetStatus,
  AttendancePunch,
  BreakLogEntry,
  BreakType,
  CandidateApplication,
  CandidateNote,
  BgvCheckItem,
  BlackoutPeriod,
  HelpdeskCannedReply,
  HelpdeskKbArticle,
  HelpdeskSlaPolicy,
  HelpdeskTicket,
  TravelExpenseLine,
  TravelPolicyConfig,
  TravelTripRequest,
  SpaceBooking,
  WorkplaceResource,
  EmployeeCertification,
  EmployeeSkillRating,
  LearningPath,
  LearningStipendRequest,
  LmsCourse,
  LmsEnrollment,
  SkillDefinition,
  FieldClient,
  FieldVisit,
  VisitOutcome,
  CanteenBillingConfig,
  DietaryTag,
  EventRsvp,
  MealMenuItem,
  MealOptIn,
  OfficeEvent,
  AppearanceMode,
  BrandConfig,
  OnboardingJourney,
  OnboardingTask,
  OnboardingTemplate,
  ProjectItem,
  RosterAssignment,
  ShiftSwapRequest,
  ShiftTemplate,
  WeeklyTimesheet,
  CandidateStage,
  CompOffClaim,
  HolidayEntry,
  LeaveLedgerEntry,
  LeavePolicyRule,
  ClearanceTask,
  ComplianceCalendarItem,
  ComplianceTraining,
  ConflictOfInterestRecord,
  CultureProfile,
  GovernancePolicy,
  GrievanceTicket,
  HandbookChapter,
  IcCommitteeConfig,
  PolicyAcknowledgement,
  PoshCaseRecord,
  PulseResponse,
  PulseSurvey,
  TrainingCompletion,
  ExitCase,
  ExitInterviewResponse,
  OffboardingPolicyConfig,
  DepartmentName,
  DocumentRequest,
  DocumentRequestStatus,
  DocumentRequestType,
  DocumentTemplate,
  Employee,
  EmployeeBankInfo,
  EmployeeIdCard,
  FaceEnrollment,
  FeedbackRequest,
  FeedbackResponse,
  FinalSettlement,
  GreetingPreferences,
  ImprovementPlan,
  InterviewRound,
  InterviewScorecard,
  IssuedDocument,
  IssuedDocumentStatus,
  JobRequisition,
  KeyResult,
  KeyResultConfidence,
  KudosPost,
  LeaveRequest,
  LeaveType,
  LetterheadConfig,
  MaintenanceStatus,
  MaintenanceTicket,
  MonthlyHrSnapshot,
  Objective,
  OfferRecord,
  OfferStatus,
  OfficeGeofence,
  OfficeOccasion,
  OneOnOneMeeting,
  OrgGreetingBannerNote,
  PayrollInput,
  PayrollInputType,
  PayrollRun,
  PayrollRunStatus,
  PerformanceCycle,
  PerformanceReview,
  PluginId,
  PrivacyRequest,
  PrivacyRequestType,
  RecruitmentSettings,
  ReimbursementClaim,
  ReimbursementStatus,
  RoleMeta,
  SalaryRevision,
  SalaryStructure,
  SavedReport,
  SecurityAuditEvent,
  SoftwareLicense,
  StatutoryRuleConfig,
  TaxDeclaration,
  UserConsentState,
  UserRole,
  WorkMode,
} from '../types/hrms'
import {
  INITIAL_ASSET_HISTORY,
  INITIAL_ASSET_REQUESTS,
  INITIAL_ASSETS,
  INITIAL_MAINTENANCE_TICKETS,
  INITIAL_SOFTWARE_LICENSES,
} from './assetSeedData'
import {
  INITIAL_ANNOUNCEMENT_COMMENTS,
  INITIAL_ANNOUNCEMENT_REACTIONS,
  INITIAL_ANNOUNCEMENT_RECEIPTS,
  INITIAL_ANNOUNCEMENTS,
} from './announcementSeedData'
import {
  INITIAL_CANDIDATES,
  INITIAL_JOB_REQUISITIONS,
  INITIAL_MONTHLY_SNAPSHOTS,
  INITIAL_SAVED_REPORTS,
} from './analyticsSeedData'
import {
  INITIAL_BGV_ITEMS,
  INITIAL_ONBOARDING_JOURNEYS,
  INITIAL_ONBOARDING_TASKS,
  INITIAL_ONBOARDING_TEMPLATES,
} from './onboardingSeedData'
import {
  INITIAL_HELPDESK_CANNED_REPLIES,
  INITIAL_HELPDESK_KB_ARTICLES,
  INITIAL_HELPDESK_SLA_POLICIES,
  INITIAL_HELPDESK_TICKETS,
} from './helpdeskSeedData'
import { INITIAL_TRAVEL_POLICY, INITIAL_TRAVEL_TRIPS } from './travelSeedData'
import { INITIAL_SPACE_BOOKINGS, INITIAL_WORKPLACE_RESOURCES } from './bookingSeedData'
import {
  INITIAL_CERTIFICATIONS,
  INITIAL_LMS_COURSES,
  INITIAL_LMS_ENROLLMENTS,
  INITIAL_LMS_PATHS,
  INITIAL_LMS_SKILLS,
  INITIAL_SKILL_RATINGS,
  INITIAL_STIPEND_REQUESTS,
} from './lmsSeedData'
import { INITIAL_FIELD_CLIENTS, INITIAL_FIELD_VISITS } from './fieldVisitSeedData'
import {
  INITIAL_CANTEEN_CONFIG,
  INITIAL_EVENT_RSVPS,
  INITIAL_MEAL_MENU,
  INITIAL_MEAL_OPT_INS,
  INITIAL_OFFICE_EVENTS,
} from './canteenSeedData'
import {
  DEFAULT_BRAND_PRESETS,
  applyBrandCssVariables,
  loadSavedAppearance,
  loadSavedBrand,
  saveAppearance,
  saveBrand,
} from '../lib/themeEngine'
import {
  INITIAL_PROJECTS,
  INITIAL_ROSTER,
  INITIAL_SHIFT_SWAPS,
  INITIAL_SHIFT_TEMPLATES,
  INITIAL_TIMESHEETS,
} from './shiftSeedData'
import {
  INITIAL_BLACKOUT_PERIODS,
  INITIAL_COMPOFF_CLAIMS,
  INITIAL_HOLIDAYS_2027,
  INITIAL_LEAVE_LEDGER,
  INITIAL_LEAVE_POLICIES,
} from './leaveSeedData'
import {
  INITIAL_COI_RECORDS,
  INITIAL_COMPLIANCE_CALENDAR,
  INITIAL_CULTURE_PROFILE,
  INITIAL_GOVERNANCE_POLICIES,
  INITIAL_GRIEVANCE_TICKETS,
  INITIAL_HANDBOOK_CHAPTERS,
  INITIAL_IC_CONFIG,
  INITIAL_POLICY_ACKS,
  INITIAL_POSH_CASES,
  INITIAL_PULSE_SURVEYS,
  INITIAL_TRAINING_COMPLETIONS,
  INITIAL_TRAININGS,
} from './governanceSeedData'
import {
  INITIAL_CLEARANCE_TASKS,
  INITIAL_EXIT_CASES,
  INITIAL_EXIT_INTERVIEWS,
  INITIAL_OFFBOARDING_POLICY,
} from './offboardingSeedData'
import { INITIAL_OFFICE_OCCASIONS } from './greetingCatalog'
import {
  INITIAL_FEEDBACK_REQUESTS,
  INITIAL_FEEDBACK_RESPONSES,
  INITIAL_IMPROVEMENT_PLANS,
  INITIAL_KEY_RESULTS,
  INITIAL_KUDOS_POSTS,
  INITIAL_OBJECTIVES,
  INITIAL_ONE_ON_ONES,
  INITIAL_PERFORMANCE_CYCLES,
  INITIAL_REVIEWS,
} from './performanceSeedData'
import {
  INITIAL_CANDIDATE_NOTES,
  INITIAL_INTERVIEW_ROUNDS,
  INITIAL_INTERVIEW_SCORECARDS,
  INITIAL_OFFER_RECORDS,
  INITIAL_RECRUITMENT_SETTINGS,
  REQ_ENRICHMENTS,
} from './recruitmentSeedData'
import {
  BUILTIN_DOCUMENT_TEMPLATES,
  INITIAL_DOCUMENT_REQUESTS,
  INITIAL_ID_CARDS,
  INITIAL_ISSUED_DOCUMENTS,
  INITIAL_LETTERHEAD_CONFIG,
} from './documentTemplates'
import {
  INITIAL_EMPLOYEE_BANK_INFO,
  INITIAL_FINAL_SETTLEMENTS,
  INITIAL_PAYROLL_RUNS,
  INITIAL_REIMBURSEMENTS,
  INITIAL_SALARY_REVISIONS,
  INITIAL_SALARY_STRUCTURES,
  INITIAL_STATUTORY_RULES,
  INITIAL_TAX_DECLARATIONS,
} from './payrollSeedData'

export const DEPARTMENTS: DepartmentName[] = [
  'Engineering',
  'Product & Design',
  'People & HR',
  'Finance & Legal',
  'Sales & Growth',
  'Operations',
]

export const ROLE_META: Record<UserRole, RoleMeta> = {
  'hr-admin': {
    id: 'hr-admin',
    label: 'HR Admin',
    shortLabel: 'HR Admin',
    description: 'Full people ops, onboarding, leave & payroll approvals',
    userId: 'HQ-1003',
  },
  executive: {
    id: 'executive',
    label: 'Executive',
    shortLabel: 'Executive',
    description: 'Org growth, burn rate, budgets & leadership alerts',
    userId: 'HQ-1001',
  },
  manager: {
    id: 'manager',
    label: 'Manager',
    shortLabel: 'Manager',
    description: 'Direct reports attendance, team pulse & leave approvals',
    userId: 'HQ-1002',
  },
  employee: {
    id: 'employee',
    label: 'Employee',
    shortLabel: 'Employee',
    description: 'Self-service check-in, leave balance & payslip view',
    userId: 'HQ-1010',
  },
  'it-admin': {
    id: 'it-admin',
    label: 'IT Admin',
    shortLabel: 'IT Admin',
    description: 'SSO access requests, device inventory & security audit',
    userId: 'HQ-1014',
  },
}

const INITIAL_EMPLOYEES: Employee[] = []

const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = []

const INITIAL_PAYROLL_INPUTS: PayrollInput[] = []

const INITIAL_ACCESS_REQUESTS: AccessRequest[] = []

const INITIAL_GEOFENCES: OfficeGeofence[] = []

const INITIAL_ATTENDANCE_PUNCHES: AttendancePunch[] = []
export interface NewEmployeeInput {
  name: string
  email: string
  personalEmail?: string
  phone: string
  gender?: Employee['gender']
  dob?: string
  maritalStatus?: Employee['maritalStatus']
  department: DepartmentName
  designation: string
  role: UserRole
  managerId: string | null
  location: string
  workMode: WorkMode
  joiningDate: string
  annualCtc: number
  requestOnboardingKit?: boolean
}

export interface NewLeaveInput {
  employeeId: string
  type: LeaveType
  startDate: string
  endDate: string
  reason: string
}

interface HarchiqContextValue {
  role: UserRole
  setRole: (role: UserRole) => void
  currentUser: Employee
  employees: Employee[]
  leaveRequests: LeaveRequest[]
  payrollInputs: PayrollInput[]
  accessRequests: AccessRequest[]
  geofences: OfficeGeofence[]
  faceEnrollments: Record<string, FaceEnrollment>
  attendancePunches: AttendancePunch[]
  userConsents: Record<string, UserConsentState>
  privacyRequests: PrivacyRequest[]
  securityEvents: SecurityAuditEvent[]
  assets: AssetItem[]
  assetHistory: AssetHistoryEvent[]
  assetRequests: AssetRequest[]
  maintenanceTickets: MaintenanceTicket[]
  softwareLicenses: SoftwareLicense[]
  announcements: Announcement[]
  announcementReceipts: AnnouncementReceipt[]
  announcementReactions: AnnouncementReaction[]
  announcementComments: AnnouncementComment[]
  monthlySnapshots: MonthlyHrSnapshot[]
  jobRequisitions: JobRequisition[]
  candidates: CandidateApplication[]
  savedReports: SavedReport[]
  analyticsHistory: AnalyticsQueryRecord[]
  salaryStructures: SalaryStructure[]
  statutoryRules: StatutoryRuleConfig
  employeeBankInfo: Record<string, EmployeeBankInfo>
  payrollRuns: PayrollRun[]
  reimbursements: ReimbursementClaim[]
  salaryRevisions: SalaryRevision[]
  finalSettlements: FinalSettlement[]
  taxDeclarations: TaxDeclaration[]
  addEmployee: (input: NewEmployeeInput) => Employee
  updateLeaveStatus: (id: string, status: ApprovalStatus) => void
  applyLeave: (input: NewLeaveInput) => LeaveRequest
  updatePayrollStatus: (id: string, status: ApprovalStatus) => void
  updateAccessRequest: (
    id: string,
    status: 'Approved' | 'Revoked',
    assignedRole: UserRole | 'pending-readonly'
  ) => void
  toggleCheckIn: (employeeId: string) => void
  enrollFace: (enrollment: FaceEnrollment) => void
  resetFaceEnrollment: (employeeId: string) => void
  recordAttendancePunch: (punch: Omit<AttendancePunch, 'id'>) => AttendancePunch
  updatePunchApproval: (id: string, status: ApprovalStatus) => void
  updateGeofence: (id: string, patch: Partial<Omit<OfficeGeofence, 'id'>>) => void
  updateUserConsent: (
    employeeId: string,
    patch: Partial<Pick<UserConsentState, 'punchLocationConsent' | 'voiceInputConsent'>>
  ) => void
  submitPrivacyRequest: (
    employeeId: string,
    type: PrivacyRequestType,
    message: string
  ) => PrivacyRequest
  updatePrivacyRequestStatus: (id: string, status: 'Reviewed' | 'Resolved') => void
  logSecurityEvent: (action: string, detail: string) => void
  addAsset: (asset: AssetItem) => void
  updateAsset: (id: string, patch: Partial<AssetItem>) => void
  assignAsset: (
    assetId: string,
    employeeId: string,
    accessories: AssetAccessory[],
    condition: AssetCondition,
    note: string
  ) => void
  acknowledgeAsset: (assetId: string, status: 'Acknowledged' | 'Disputed', note?: string) => void
  returnAsset: (
    assetId: string,
    nextStatus: 'In Stock' | 'In Repair' | 'Retired',
    condition: AssetCondition,
    accessoriesReturned: AssetAccessory[],
    damageFlag: boolean,
    note: string
  ) => void
  changeAssetTerminalStatus: (
    assetId: string,
    status: 'Lost / Stolen' | 'Retired',
    reason: string
  ) => void
  markAssetVerified: (assetId: string) => void
  createAssetRequest: (input: {
    employeeId: string
    type: AssetRequestType
    category: AssetCategory
    itemLabel: string
    priority: 'Low' | 'Medium' | 'High'
    reason: string
    relatedAssetId?: string
  }) => AssetRequest
  updateAssetRequestStatus: (id: string, status: AssetRequestStatus, note?: string) => void
  createMaintenanceTicket: (input: {
    assetId: string
    reportedByEmployeeId: string
    issueSummary: string
    vendorName: string
    estimatedCostINR: number
    expectedReturnDate: string
  }) => MaintenanceTicket
  updateMaintenanceStatus: (
    id: string,
    status: MaintenanceStatus,
    returnAssetStatus?: 'In Stock' | 'Assigned' | 'Retired',
    note?: string
  ) => void
  addSoftwareLicense: (license: Omit<SoftwareLicense, 'id'>) => void
  addLicenseSeats: (id: string, delta: number) => void
  toggleLicenseSeat: (licenseId: string, employeeId: string) => void
  upsertAnnouncement: (
    item: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt' | 'version'> & {
      id?: string
      bumpVersion?: boolean
    }
  ) => Announcement
  togglePinAnnouncement: (id: string) => void
  archiveAnnouncement: (id: string) => void
  publishAnnouncementNow: (id: string) => void
  duplicateAnnouncement: (id: string) => void
  markAnnouncementRead: (announcementId: string, employeeId: string, isRead: boolean) => void
  acknowledgeAnnouncement: (announcementId: string, employeeId: string) => void
  toggleAnnouncementReaction: (
    announcementId: string,
    employeeId: string,
    emoji: AnnouncementEmoji
  ) => void
  addAnnouncementComment: (announcementId: string, text: string) => void
  togglePinCommentAnswer: (commentId: string) => void
  sendAnnouncementReminders: (announcementId: string, employeeIds: string[]) => void
  saveCustomReport: (report: Omit<SavedReport, 'id' | 'createdAt'>) => SavedReport
  deleteSavedReport: (id: string) => void
  togglePinSavedReport: (id: string) => void
  addAnalyticsHistoryItem: (prompt: string, title: string) => void
  addPayrollInput: (input: {
    employeeId: string
    type: PayrollInputType
    reason: string
    quantity: string
    amount: number
  }) => void
  createPayrollRun: (monthLabel: string, cutoffDate: string, payDate: string) => PayrollRun
  updatePayrollRunStatus: (id: string, status: PayrollRunStatus, note?: string) => void
  publishPayrollRunPayslips: (id: string, published: boolean) => void
  updateEmployeeBankInfo: (employeeId: string, info: EmployeeBankInfo) => void
  submitReimbursement: (input: Omit<ReimbursementClaim, 'id' | 'status'>) => void
  updateReimbursementStatus: (id: string, status: ReimbursementStatus, note?: string) => void
  proposeSalaryRevision: (input: Omit<SalaryRevision, 'id' | 'status' | 'incrementPct'>) => void
  updateSalaryRevisionStatus: (id: string, status: SalaryRevision['status']) => void
  updateFinalSettlement: (id: string, patch: Partial<FinalSettlement>) => void
  updateStatutoryRules: (patch: Partial<StatutoryRuleConfig>) => void
  updateSalaryStructure: (id: string, patch: Partial<SalaryStructure>) => void
  upsertTaxDeclaration: (decl: TaxDeclaration) => void
  letterheadConfig: LetterheadConfig
  documentTemplates: DocumentTemplate[]
  issuedDocuments: IssuedDocument[]
  idCards: EmployeeIdCard[]
  documentRequests: DocumentRequest[]
  updateLetterheadConfig: (patch: Partial<LetterheadConfig>) => void
  saveDocumentTemplate: (tpl: DocumentTemplate) => void
  deleteDocumentTemplate: (id: string) => void
  resetDocumentTemplate: (id: string) => void
  saveIssuedDocument: (doc: IssuedDocument) => void
  updateIssuedDocumentStatus: (
    id: string,
    status: IssuedDocumentStatus,
    note?: string
  ) => void
  upsertIdCard: (card: EmployeeIdCard) => void
  issueOrReissueIdCard: (card: EmployeeIdCard, revokeReason?: string) => void
  revokeIdCard: (cardId: string, reason: string) => void
  createDocumentRequest: (input: {
    employeeId: string
    requestedType: DocumentRequestType
    purposeNote: string
    includeSalaryFlag: boolean
    urgency: 'Normal' | 'Urgent'
  }) => DocumentRequest
  updateDocumentRequestStatus: (
    id: string,
    status: DocumentRequestStatus,
    resolutionNote?: string,
    linkedIssuedDocId?: string
  ) => void
  getNextDocSequence: () => number
  interviews: InterviewRound[]
  scorecards: InterviewScorecard[]
  offers: OfferRecord[]
  candidateNotes: CandidateNote[]
  recruitmentSettings: RecruitmentSettings
  upsertJobRequisition: (req: JobRequisition) => void
  updateRequisitionStatus: (
    id: string,
    patch: Partial<Pick<JobRequisition, 'status' | 'approvalStatus' | 'publishOnCareers' | 'approvedByRole'>>
  ) => void
  addCandidate: (cand: Omit<CandidateApplication, 'id'>) => CandidateApplication
  moveCandidateStage: (
    id: string,
    stage: CandidateStage,
    extra?: { rejectionReason?: string; declineReason?: CandidateApplication['declineReason']; statusNote?: string }
  ) => void
  markCandidateConverted: (candidateId: string, employeeId: string) => void
  scheduleInterview: (round: Omit<InterviewRound, 'id'>) => InterviewRound
  updateInterviewStatus: (
    id: string,
    status: InterviewRound['status'],
    linkedVisitorPassId?: string
  ) => void
  submitScorecard: (card: Omit<InterviewScorecard, 'id' | 'submittedAt'>) => void
  upsertOffer: (offer: OfferRecord) => void
  updateOfferStatus: (
    id: string,
    status: OfferStatus,
    declineReason?: OfferRecord['declineReason'],
    linkedIssuedDocId?: string
  ) => void
  addCandidateNote: (note: Omit<CandidateNote, 'id' | 'timestamp'>) => void
  updateRecruitmentSettings: (patch: Partial<RecruitmentSettings>) => void
  purgeExpiredRejectedCandidates: () => number
  performanceCycles: PerformanceCycle[]
  objectives: Objective[]
  keyResults: KeyResult[]
  performanceReviews: PerformanceReview[]
  feedbackRequests: FeedbackRequest[]
  feedbackResponses: FeedbackResponse[]
  kudosPosts: KudosPost[]
  oneOnOnes: OneOnOneMeeting[]
  improvementPlans: ImprovementPlan[]
  createPerformanceCycle: (cycle: PerformanceCycle) => void
  addObjectiveWithKr: (obj: Omit<Objective, 'id' | 'createdAt'>, kr?: Omit<KeyResult, 'id' | 'objectiveId' | 'checkIns'>) => void
  checkInKeyResult: (krId: string, newVal: number, confidence: KeyResultConfidence, note: string) => void
  updatePerformanceReview: (id: string, patch: Partial<PerformanceReview>, auditAction?: string) => void
  calibrateReviewRating: (id: string, newRating: number, potential: 'Low' | 'Moderate' | 'High', reason: string) => void
  createFeedbackRequest: (req: Omit<FeedbackRequest, 'id' | 'status'>) => void
  submitFeedbackResponse: (resp: Omit<FeedbackResponse, 'id' | 'submittedAt'>) => void
  postKudos: (post: Omit<KudosPost, 'id' | 'createdAt' | 'reactions'>) => void
  toggleKudosReaction: (kudosId: string, emoji: string) => void
  scheduleOneOnOne: (meeting: Omit<OneOnOneMeeting, 'id'>) => void
  updateOneOnOne: (id: string, patch: Partial<OneOnOneMeeting>) => void
  upsertImprovementPlan: (plan: ImprovementPlan) => void
  enabledPlugins: Record<PluginId, boolean>
  togglePlugin: (id: PluginId) => void
  setPluginEnabled: (id: PluginId, enabled: boolean) => void
  greetingPrefs: GreetingPreferences
  updateGreetingPrefs: (patch: Partial<GreetingPreferences>) => void
  officeOccasions: OfficeOccasion[]
  upsertOfficeOccasion: (occ: OfficeOccasion) => void
  orgBannerNote: OrgGreetingBannerNote | null
  updateOrgBannerNote: (note: OrgGreetingBannerNote | null) => void
  exitCases: ExitCase[]
  clearanceTasks: ClearanceTask[]
  exitInterviews: ExitInterviewResponse[]
  offboardingPolicy: OffboardingPolicyConfig
  upsertExitCase: (ec: ExitCase) => void
  updateClearanceTask: (id: string, patch: Partial<ClearanceTask>) => void
  addClearanceTask: (task: Omit<ClearanceTask, 'id'>) => void
  submitExitInterview: (resp: Omit<ExitInterviewResponse, 'id' | 'submittedAt'>) => void
  updateOffboardingPolicy: (patch: Partial<OffboardingPolicyConfig>) => void
  reassignDirectReports: (fromManagerId: string, toManagerId: string) => void
  completeExitAndArchive: (exitCaseId: string) => void
  isIcMember: boolean
  setIsIcMember: (v: boolean) => void
  cultureProfile: CultureProfile
  handbookChapters: HandbookChapter[]
  governancePolicies: GovernancePolicy[]
  policyAcknowledgements: PolicyAcknowledgement[]
  complianceTrainings: ComplianceTraining[]
  trainingCompletions: TrainingCompletion[]
  icConfig: IcCommitteeConfig
  poshCases: PoshCaseRecord[]
  grievanceTickets: GrievanceTicket[]
  coiRecords: ConflictOfInterestRecord[]
  pulseSurveys: PulseSurvey[]
  complianceCalendar: ComplianceCalendarItem[]
  acknowledgePolicy: (policyId: string, version: number) => void
  upsertPolicy: (policy: GovernancePolicy) => void
  recordTrainingCompletion: (comp: TrainingCompletion) => void
  submitPoshCase: (record: Omit<PoshCaseRecord, 'id' | 'submittedAt' | 'confidentialNotes'>) => PoshCaseRecord
  updatePoshCase: (id: string, patch: Partial<PoshCaseRecord>) => void
  submitGrievance: (ticket: GrievanceTicket) => void
  updateGrievance: (id: string, patch: Partial<GrievanceTicket>) => void
  submitCoiRecord: (rec: Omit<ConflictOfInterestRecord, 'id' | 'submittedAt'>) => void
  submitPulseResponse: (resp: Omit<PulseResponse, 'submittedAt'>) => void
  updateCalendarItem: (id: string, status: ComplianceCalendarItem['status']) => void
  leavePolicies: LeavePolicyRule[]
  holidays: HolidayEntry[]
  blackoutPeriods: BlackoutPeriod[]
  compOffClaims: CompOffClaim[]
  leaveLedger: LeaveLedgerEntry[]
  updateLeavePolicy: (id: string, patch: Partial<LeavePolicyRule>) => void
  addHoliday: (holiday: Omit<HolidayEntry, 'id'>) => void
  submitCompOffClaim: (workedDate: string, reason: string, expiresAt: string) => void
  updateCompOffStatus: (id: string, status: ApprovalStatus) => void
  runMonthlyLeaveAccrual: (entries: { code: LeavePolicyRule['code']; amount: number }[]) => void
  withdrawLeaveRequest: (id: string) => void
  shiftTemplates: ShiftTemplate[]
  projects: ProjectItem[]
  roster: RosterAssignment[]
  shiftSwaps: ShiftSwapRequest[]
  weeklyTimesheets: WeeklyTimesheet[]
  breakLogs: BreakLogEntry[]
  startBreak: (employeeId: string, breakType?: BreakType) => void
  endBreak: (employeeId: string) => void
  setRosterShift: (employeeId: string, date: string, shiftTemplateId: string) => void
  requestShiftSwap: (swap: Omit<ShiftSwapRequest, 'id' | 'status' | 'createdAt'>) => void
  updateShiftSwapStatus: (id: string, status: ShiftSwapRequest['status']) => void
  upsertWeeklyTimesheet: (ts: WeeklyTimesheet) => void
  updateTimesheetStatus: (id: string, status: WeeklyTimesheet['status'], note?: string) => void
  upsertProject: (project: ProjectItem) => void
  onboardingJourneys: OnboardingJourney[]
  onboardingTasks: OnboardingTask[]
  bgvChecks: BgvCheckItem[]
  onboardingTemplates: OnboardingTemplate[]
  updateOnboardingTaskStatus: (id: string, status: OnboardingTask['status']) => void
  updateBgvStatus: (id: string, status: BgvCheckItem['status'], vendorNote?: string) => void
  submitPreboardingDoc: (journeyId: string, docLabel: string) => void
  helpdeskTickets: HelpdeskTicket[]
  helpdeskKbArticles: HelpdeskKbArticle[]
  helpdeskSlaPolicies: HelpdeskSlaPolicy[]
  helpdeskCannedReplies: HelpdeskCannedReply[]
  createHelpdeskTicket: (
    input: Omit<HelpdeskTicket, 'id' | 'createdAt' | 'comments' | 'status'>
  ) => HelpdeskTicket
  updateHelpdeskTicket: (id: string, patch: Partial<HelpdeskTicket>, auditNote?: string) => void
  addHelpdeskComment: (ticketId: string, body: string, isInternalNote: boolean) => void
  submitHelpdeskCsat: (ticketId: string, rating: number, feedback: string) => void
  voteKbArticle: (articleId: string, helpful: boolean) => void
  addKbArticle: (article: Omit<HelpdeskKbArticle, 'id' | 'helpfulYes' | 'helpfulNo' | 'updatedAt'>) => void
  updateSlaPolicy: (priority: HelpdeskSlaPolicy['priority'], firstResponseBusinessHours: number, resolutionBusinessHours: number) => void
  travelTrips: TravelTripRequest[]
  travelPolicy: TravelPolicyConfig
  createTravelTrip: (input: Omit<TravelTripRequest, 'id' | 'createdAt' | 'status' | 'advanceIssuedINR' | 'expenseLines'>) => TravelTripRequest
  addTravelExpenseLine: (tripId: string, line: Omit<TravelExpenseLine, 'id'>) => void
  updateTravelTripStatus: (tripId: string, status: TravelTripRequest['status'], reviewNote?: string) => void
  disburseTravelAdvance: (tripId: string, amountINR: number, utrRef: string) => void
  settleTravelTrip: (tripId: string) => void
  pushTripBalanceToPayroll: (tripId: string, amountINR: number) => void
  updateTravelPolicy: (patch: Partial<TravelPolicyConfig>) => void
  workplaceResources: WorkplaceResource[]
  spaceBookings: SpaceBooking[]
  createSpaceBooking: (input: Omit<SpaceBooking, 'id' | 'status' | 'createdAt'>) => SpaceBooking
  checkInSpaceBooking: (id: string) => void
  cancelSpaceBooking: (id: string) => void
  toggleResourceMaintenance: (resourceId: string) => void
  addWorkplaceResource: (resource: Omit<WorkplaceResource, 'id'>) => void
  lmsCourses: LmsCourse[]
  lmsPaths: LearningPath[]
  lmsSkills: SkillDefinition[]
  lmsEnrollments: LmsEnrollment[]
  skillRatings: EmployeeSkillRating[]
  certifications: EmployeeCertification[]
  stipendRequests: LearningStipendRequest[]
  enrollLmsCourse: (courseId: string) => void
  toggleCourseCheckpoint: (courseId: string, checkpointIndex: number) => void
  updateEmployeeSkill: (skillId: string, level: 1 | 2 | 3 | 4) => void
  verifyEmployeeSkill: (employeeId: string, skillId: string) => void
  addCertification: (cert: Omit<EmployeeCertification, 'id' | 'verified'>) => void
  verifyCertification: (certId: string) => void
  submitStipendRequest: (courseTitle: string, provider: string, amountINR: number) => void
  updateStipendStatus: (id: string, status: LearningStipendRequest['status']) => void
  fieldClients: FieldClient[]
  fieldVisits: FieldVisit[]
  addFieldClient: (client: Omit<FieldClient, 'id'>) => FieldClient
  checkInFieldVisit: (input: {
    clientId: string
    clientName: string
    areaCity: string
    lat?: number
    lng?: number
    accuracyM?: number
    locationLabel?: string
    simulated?: boolean
    photoSkipped?: boolean
  }) => FieldVisit
  checkOutFieldVisit: (
    visitId: string,
    outcome: VisitOutcome,
    notes: string,
    nextFollowUpDate?: string
  ) => void
  pushFieldMileageToPayroll: (repName: string, date: string, km: number, ratePerKm: number, visitIds: string[]) => void
  canteenConfig: CanteenBillingConfig
  mealMenu: MealMenuItem[]
  mealOptIns: MealOptIn[]
  officeEvents: OfficeEvent[]
  eventRsvps: EventRsvp[]
  toggleMealOptIn: (menuItemId: string, dietaryPref: DietaryTag, guestMeal: boolean, allergyNote?: string) => void
  redeemMealPass: (id: string) => void
  upsertEventRsvp: (eventId: string, response: EventRsvp['response'], mealChoice: DietaryTag, plusOne: boolean) => void
  updateCanteenConfig: (patch: Partial<CanteenBillingConfig>) => void
  brandConfig: BrandConfig
  appearanceMode: AppearanceMode
  setAppearanceMode: (mode: AppearanceMode) => void
  updateBrandConfig: (patch: Partial<BrandConfig>) => void
  resetBrandConfig: () => void
  getEmployeeById: (id: string | null) => Employee | undefined
}

const HarchiqContext = createContext<HarchiqContextValue | null>(null)

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatINRCompact(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)} L`
  }
  return formatINR(amount)
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
}

export function HarchiqProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>('hr-admin')
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES)
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS)
  const [payrollInputs, setPayrollInputs] = useState<PayrollInput[]>(INITIAL_PAYROLL_INPUTS)
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>(INITIAL_ACCESS_REQUESTS)
  const [geofences, setGeofences] = useState<OfficeGeofence[]>(INITIAL_GEOFENCES)
  const [faceEnrollments, setFaceEnrollments] = useState<Record<string, FaceEnrollment>>({})
  const [attendancePunches, setAttendancePunches] =
    useState<AttendancePunch[]>(INITIAL_ATTENDANCE_PUNCHES)
  const [userConsents, setUserConsents] = useState<Record<string, UserConsentState>>({})
  const [privacyRequests, setPrivacyRequests] = useState<PrivacyRequest[]>([])
  const [assets, setAssets] = useState<AssetItem[]>(INITIAL_ASSETS)
  const [assetHistory, setAssetHistory] = useState<AssetHistoryEvent[]>(INITIAL_ASSET_HISTORY)
  const [assetRequests, setAssetRequests] = useState<AssetRequest[]>(INITIAL_ASSET_REQUESTS)
  const [maintenanceTickets, setMaintenanceTickets] = useState<MaintenanceTicket[]>(
    INITIAL_MAINTENANCE_TICKETS
  )
  const [softwareLicenses, setSoftwareLicenses] =
    useState<SoftwareLicense[]>(INITIAL_SOFTWARE_LICENSES)
  const [announcements, setAnnouncements] = useState<Announcement[]>(INITIAL_ANNOUNCEMENTS)
  const [announcementReceipts, setAnnouncementReceipts] = useState<AnnouncementReceipt[]>(
    INITIAL_ANNOUNCEMENT_RECEIPTS
  )
  const [announcementReactions, setAnnouncementReactions] = useState<AnnouncementReaction[]>(
    INITIAL_ANNOUNCEMENT_REACTIONS
  )
  const [announcementComments, setAnnouncementComments] = useState<AnnouncementComment[]>(
    INITIAL_ANNOUNCEMENT_COMMENTS
  )
  const [monthlySnapshots] = useState<MonthlyHrSnapshot[]>(INITIAL_MONTHLY_SNAPSHOTS)
  const [jobRequisitions, setJobRequisitions] = useState<JobRequisition[]>(() =>
    INITIAL_JOB_REQUISITIONS.map((r) => ({ ...r, ...(REQ_ENRICHMENTS[r.id] ?? {}) }))
  )
  const [candidates, setCandidates] = useState<CandidateApplication[]>(() =>
    INITIAL_CANDIDATES.map((c, idx) => {
      const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')
      const req = REQ_ENRICHMENTS[c.requisitionId]
      const reqSkills = req?.skillsRequired ?? []
      return {
        ...c,
        email: `${slug}@example.com`,
        phoneE164: `+9198290${String(10100 + idx).slice(-5)}`,
        currentCity: idx % 3 === 0 ? 'Jaipur' : idx % 3 === 1 ? 'Bengaluru' : 'Delhi NCR',
        experienceYears: 2 + (idx % 5),
        expectedCtcINR: c.offerAmountINR ? Math.round(c.offerAmountINR * 1.04) : 1400000 + (idx % 6) * 200000,
        noticePeriodDays: 30,
        resumeFileName: `${slug}-resume.pdf`,
        resumeSummaryText: `Experienced professional with background in ${reqSkills.slice(0, 3).join(', ') || 'cross-functional execution'}. Demo metadata — connect secure S3/file storage in production.`,
        skills: reqSkills.filter((_, sIdx) => (idx + sIdx) % 3 !== 0),
        referredByEmployeeId: c.source === 'Referral' ? 'HQ-1002' : undefined,
        consentAcceptedAt: c.appliedAt,
        privacyNoticeVersion: 'v1.0',
      }
    })
  )
  const [interviews, setInterviews] = useState<InterviewRound[]>(INITIAL_INTERVIEW_ROUNDS)
  const [scorecards, setScorecards] = useState<InterviewScorecard[]>(INITIAL_INTERVIEW_SCORECARDS)
  const [offers, setOffers] = useState<OfferRecord[]>(INITIAL_OFFER_RECORDS)
  const [candidateNotes, setCandidateNotes] = useState<CandidateNote[]>(INITIAL_CANDIDATE_NOTES)
  const [recruitmentSettings, setRecruitmentSettings] = useState<RecruitmentSettings>(
    INITIAL_RECRUITMENT_SETTINGS
  )
  const [performanceCycles, setPerformanceCycles] = useState<PerformanceCycle[]>(INITIAL_PERFORMANCE_CYCLES)
  const [objectives, setObjectives] = useState<Objective[]>(INITIAL_OBJECTIVES)
  const [keyResults, setKeyResults] = useState<KeyResult[]>(INITIAL_KEY_RESULTS)
  const [performanceReviews, setPerformanceReviews] = useState<PerformanceReview[]>(INITIAL_REVIEWS)
  const [feedbackRequests, setFeedbackRequests] = useState<FeedbackRequest[]>(INITIAL_FEEDBACK_REQUESTS)
  const [feedbackResponses, setFeedbackResponses] = useState<FeedbackResponse[]>(INITIAL_FEEDBACK_RESPONSES)
  const [kudosPosts, setKudosPosts] = useState<KudosPost[]>(INITIAL_KUDOS_POSTS)
  const [oneOnOnes, setOneOnOnes] = useState<OneOnOneMeeting[]>(INITIAL_ONE_ON_ONES)
  const [improvementPlans, setImprovementPlans] = useState<ImprovementPlan[]>(INITIAL_IMPROVEMENT_PLANS)
  const [enabledPlugins, setEnabledPlugins] = useState<Record<PluginId, boolean>>(() => {
    const defaults: Record<PluginId, boolean> = {
      payroll: true,
      assets: true,
      analytics: true,
      documents: true,
      recruitment: true,
      performance: true,
      offboarding: false,
      governance: false,
      shifts: false,
      onboarding: false,
      helpdesk: false,
      travel: false,
      booking: false,
      lms: false,
      'field-visits': false,
      canteen: false,
      'attendance-leave': false,
      announcements: false,
      'it-access': false,
    }
    try {
      const raw = localStorage.getItem('ofc360_enabled_plugins')
      if (raw) return { ...defaults, ...(JSON.parse(raw) as Partial<Record<PluginId, boolean>>) }
    } catch {
      // ignore storage errors
    }
    return defaults
  })
  const [greetingPrefs, setGreetingPrefs] = useState<GreetingPreferences>(() => {
    const defaults: GreetingPreferences = {
      language: 'en-IN',
      tone: 'calm',
      showWorkContext: true,
      showOccasions: true,
      speakOnVoiceOpen: true,
      allowSubtleEmoji: false,
    }
    try {
      const raw = localStorage.getItem('ofc360_greeting_prefs')
      if (raw) return { ...defaults, ...(JSON.parse(raw) as Partial<GreetingPreferences>) }
    } catch {
      // ignore
    }
    return defaults
  })
  const [officeOccasions, setOfficeOccasions] = useState<OfficeOccasion[]>(INITIAL_OFFICE_OCCASIONS)
  const [orgBannerNote, setOrgBannerNote] = useState<OrgGreetingBannerNote | null>(null)
  const [exitCases, setExitCases] = useState<ExitCase[]>(INITIAL_EXIT_CASES)
  const [clearanceTasks, setClearanceTasks] = useState<ClearanceTask[]>(INITIAL_CLEARANCE_TASKS)
  const [exitInterviews, setExitInterviews] = useState<ExitInterviewResponse[]>(INITIAL_EXIT_INTERVIEWS)
  const [offboardingPolicy, setOffboardingPolicy] = useState<OffboardingPolicyConfig>(INITIAL_OFFBOARDING_POLICY)
  const [isIcMember, setIsIcMember] = useState(false)
  const [cultureProfile] = useState<CultureProfile>(INITIAL_CULTURE_PROFILE)
  const [handbookChapters] = useState<HandbookChapter[]>(INITIAL_HANDBOOK_CHAPTERS)
  const [governancePolicies, setGovernancePolicies] = useState<GovernancePolicy[]>(INITIAL_GOVERNANCE_POLICIES)
  const [policyAcknowledgements, setPolicyAcknowledgements] = useState<PolicyAcknowledgement[]>(INITIAL_POLICY_ACKS)
  const [complianceTrainings] = useState<ComplianceTraining[]>(INITIAL_TRAININGS)
  const [trainingCompletions, setTrainingCompletions] = useState<TrainingCompletion[]>(INITIAL_TRAINING_COMPLETIONS)
  const [icConfig] = useState<IcCommitteeConfig>(INITIAL_IC_CONFIG)
  const [poshCases, setPoshCases] = useState<PoshCaseRecord[]>(INITIAL_POSH_CASES)
  const [grievanceTickets, setGrievanceTickets] = useState<GrievanceTicket[]>(INITIAL_GRIEVANCE_TICKETS)
  const [coiRecords, setCoiRecords] = useState<ConflictOfInterestRecord[]>(INITIAL_COI_RECORDS)
  const [pulseSurveys, setPulseSurveys] = useState<PulseSurvey[]>(INITIAL_PULSE_SURVEYS)
  const [complianceCalendar, setComplianceCalendar] = useState<ComplianceCalendarItem[]>(INITIAL_COMPLIANCE_CALENDAR)
  const [leavePolicies, setLeavePolicies] = useState<LeavePolicyRule[]>(INITIAL_LEAVE_POLICIES)
  const [holidays, setHolidays] = useState<HolidayEntry[]>(INITIAL_HOLIDAYS_2027)
  const [blackoutPeriods] = useState<BlackoutPeriod[]>(INITIAL_BLACKOUT_PERIODS)
  const [compOffClaims, setCompOffClaims] = useState<CompOffClaim[]>(INITIAL_COMPOFF_CLAIMS)
  const [leaveLedger, setLeaveLedger] = useState<LeaveLedgerEntry[]>(INITIAL_LEAVE_LEDGER)
  const [shiftTemplates] = useState<ShiftTemplate[]>(INITIAL_SHIFT_TEMPLATES)
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS)
  const [roster, setRoster] = useState<RosterAssignment[]>(INITIAL_ROSTER)
  const [shiftSwaps, setShiftSwaps] = useState<ShiftSwapRequest[]>(INITIAL_SHIFT_SWAPS)
  const [weeklyTimesheets, setWeeklyTimesheets] = useState<WeeklyTimesheet[]>(INITIAL_TIMESHEETS)
  const [breakLogs, setBreakLogs] = useState<BreakLogEntry[]>(() => {
    try {
      const raw = localStorage.getItem('ofc360_break_logs_v1')
      return raw ? (JSON.parse(raw) as BreakLogEntry[]) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('ofc360_break_logs_v1', JSON.stringify(breakLogs))
    } catch {
      // ignore storage quota errors
    }
  }, [breakLogs])
  const [onboardingJourneys, setOnboardingJourneys] = useState<OnboardingJourney[]>(INITIAL_ONBOARDING_JOURNEYS)
  const [onboardingTasks, setOnboardingTasks] = useState<OnboardingTask[]>(INITIAL_ONBOARDING_TASKS)
  const [bgvChecks, setBgvChecks] = useState<BgvCheckItem[]>(INITIAL_BGV_ITEMS)
  const [onboardingTemplates] = useState<OnboardingTemplate[]>(INITIAL_ONBOARDING_TEMPLATES)
  const [helpdeskTickets, setHelpdeskTickets] = useState<HelpdeskTicket[]>(INITIAL_HELPDESK_TICKETS)
  const [helpdeskKbArticles, setHelpdeskKbArticles] = useState<HelpdeskKbArticle[]>(
    INITIAL_HELPDESK_KB_ARTICLES
  )
  const [helpdeskSlaPolicies, setHelpdeskSlaPolicies] = useState<HelpdeskSlaPolicy[]>(
    INITIAL_HELPDESK_SLA_POLICIES
  )
  const [helpdeskCannedReplies] = useState<HelpdeskCannedReply[]>(INITIAL_HELPDESK_CANNED_REPLIES)
  const [travelTrips, setTravelTrips] = useState<TravelTripRequest[]>(INITIAL_TRAVEL_TRIPS)
  const [travelPolicy, setTravelPolicy] = useState<TravelPolicyConfig>(INITIAL_TRAVEL_POLICY)
  const [workplaceResources, setWorkplaceResources] = useState<WorkplaceResource[]>(
    INITIAL_WORKPLACE_RESOURCES
  )
  const [spaceBookings, setSpaceBookings] = useState<SpaceBooking[]>(INITIAL_SPACE_BOOKINGS)
  const [lmsCourses] = useState<LmsCourse[]>(INITIAL_LMS_COURSES)
  const [lmsPaths] = useState<LearningPath[]>(INITIAL_LMS_PATHS)
  const [lmsSkills] = useState<SkillDefinition[]>(INITIAL_LMS_SKILLS)
  const [lmsEnrollments, setLmsEnrollments] = useState<LmsEnrollment[]>(INITIAL_LMS_ENROLLMENTS)
  const [skillRatings, setSkillRatings] = useState<EmployeeSkillRating[]>(INITIAL_SKILL_RATINGS)
  const [certifications, setCertifications] = useState<EmployeeCertification[]>(INITIAL_CERTIFICATIONS)
  const [stipendRequests, setStipendRequests] = useState<LearningStipendRequest[]>(
    INITIAL_STIPEND_REQUESTS
  )
  const [fieldClients, setFieldClients] = useState<FieldClient[]>(INITIAL_FIELD_CLIENTS)
  const [fieldVisits, setFieldVisits] = useState<FieldVisit[]>(INITIAL_FIELD_VISITS)
  const [canteenConfig, setCanteenConfig] = useState<CanteenBillingConfig>(INITIAL_CANTEEN_CONFIG)
  const [mealMenu] = useState<MealMenuItem[]>(INITIAL_MEAL_MENU)
  const [mealOptIns, setMealOptIns] = useState<MealOptIn[]>(INITIAL_MEAL_OPT_INS)
  const [officeEvents] = useState<OfficeEvent[]>(INITIAL_OFFICE_EVENTS)
  const [eventRsvps, setEventRsvps] = useState<EventRsvp[]>(INITIAL_EVENT_RSVPS)
  const [brandConfig, setBrandConfig] = useState<BrandConfig>(loadSavedBrand)
  const [appearanceMode, setAppearanceModeState] = useState<AppearanceMode>(loadSavedAppearance)

  useEffect(() => {
    applyBrandCssVariables(brandConfig, appearanceMode)
  }, [brandConfig, appearanceMode])
  const [savedReports, setSavedReports] = useState<SavedReport[]>(INITIAL_SAVED_REPORTS)
  const [analyticsHistory, setAnalyticsHistory] = useState<AnalyticsQueryRecord[]>([])
  const [salaryStructures, setSalaryStructures] = useState<SalaryStructure[]>(
    INITIAL_SALARY_STRUCTURES
  )
  const [statutoryRules, setStatutoryRules] = useState<StatutoryRuleConfig>(
    INITIAL_STATUTORY_RULES
  )
  const [employeeBankInfo, setEmployeeBankInfo] = useState<Record<string, EmployeeBankInfo>>(
    INITIAL_EMPLOYEE_BANK_INFO
  )
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>(INITIAL_PAYROLL_RUNS)
  const [reimbursements, setReimbursements] =
    useState<ReimbursementClaim[]>(INITIAL_REIMBURSEMENTS)
  const [salaryRevisions, setSalaryRevisions] =
    useState<SalaryRevision[]>(INITIAL_SALARY_REVISIONS)
  const [finalSettlements, setFinalSettlements] = useState<FinalSettlement[]>(
    INITIAL_FINAL_SETTLEMENTS
  )
  const [taxDeclarations, setTaxDeclarations] =
    useState<TaxDeclaration[]>(INITIAL_TAX_DECLARATIONS)
  const [letterheadConfig, setLetterheadConfig] =
    useState<LetterheadConfig>(INITIAL_LETTERHEAD_CONFIG)
  const [documentTemplates, setDocumentTemplates] =
    useState<DocumentTemplate[]>(BUILTIN_DOCUMENT_TEMPLATES)
  const [issuedDocuments, setIssuedDocuments] =
    useState<IssuedDocument[]>(INITIAL_ISSUED_DOCUMENTS)
  const [idCards, setIdCards] = useState<EmployeeIdCard[]>(INITIAL_ID_CARDS)
  const [documentRequests, setDocumentRequests] =
    useState<DocumentRequest[]>(INITIAL_DOCUMENT_REQUESTS)
  const [securityEvents, setSecurityEvents] = useState<SecurityAuditEvent[]>([])

  const getEmployeeById = useCallback(
    (id: string | null) => (id ? employees.find((e) => e.id === id) : undefined),
    [employees]
  )

  const currentUser = useMemo<Employee>(() => {
    const meta = ROLE_META[role]
    const matched = employees.find((e) => e.id === meta.userId) ?? employees[0]
    if (matched) return matched
    const session = loadSession()
    const setup = loadCompanySetup()
    return {
      id: session?.userId ?? 'OWNER',
      name: setup?.hrName || session?.name || 'Admin',
      email: setup?.hrEmail || session?.email || '',
      phone: setup?.hrPhone || session?.phone || '',
      department: 'People & HR',
      designation: setup?.hrDesignation || meta.label,
      role,
      managerId: null,
      location: setup?.hqCity || '',
      status: 'Active',
      workMode: 'On-site',
      joiningDate: session?.loggedInAt?.slice(0, 10) || new Date().toISOString().slice(0, 10),
      annualCtc: 0,
      attendanceRate: 0,
      leaveBalance: { cl: 0, sl: 0, el: 0 },
      laptopAsset: '',
      checkedInToday: false,
    }
  }, [role, employees])

  const logSecurityEvent = useCallback(
    (action: string, detail: string) => {
      const ts = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      setSecurityEvents((prev) => [
        {
          id: `EV-${Date.now()}-${Math.floor(Math.random() * 999)}`,
          actorName: currentUser.name,
          actorRole: role,
          action,
          detail,
          timestamp: ts,
        },
        ...prev.slice(0, 39),
      ])
    },
    [currentUser.name, role]
  )

  const handleSetRole = useCallback(
    (nextRole: UserRole) => {
      setRole(nextRole)
      const ts = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      setSecurityEvents((prev) => [
        {
          id: `EV-${Date.now()}`,
          actorName: employees.find((e) => e.id === ROLE_META[nextRole].userId)?.name ?? 'User',
          actorRole: nextRole,
          action: 'Role Switched',
          detail: `Active workspace view changed to ${ROLE_META[nextRole].label}.`,
          timestamp: ts,
        },
        ...prev.slice(0, 39),
      ])
    },
    [employees]
  )

  const addEmployee = useCallback(
    (input: NewEmployeeInput): Employee => {
      const nextNum = 1040 + employees.length - INITIAL_EMPLOYEES.length + 1
      const id = `HQ-${nextNum}`
      const newEmp: Employee = {
        id,
        name: input.name.trim(),
        email: input.email.trim(),
        personalEmail: input.personalEmail?.trim() || undefined,
        phone: input.phone.trim() || '+91 98290 00000',
        gender: input.gender,
        dob: input.dob || undefined,
        maritalStatus: input.maritalStatus,
        department: input.department,
        designation: input.designation.trim(),
        role: input.role,
        managerId: input.managerId,
        location: input.location.trim() || 'Jaipur HQ',
        workMode: input.workMode,
        joiningDate: input.joiningDate,
        annualCtc: input.annualCtc,
        status: 'Onboarding',
        attendanceRate: 100,
        leaveBalance: { cl: 6, sl: 6, el: 12 },
        laptopAsset: 'MacBook Air 13" · Queued',
        checkedInToday: false,
      }
      setEmployees((prev) => [newEmp, ...prev])
      if (input.requestOnboardingKit) {
        const kitReq: AssetRequest = {
          id: `AR-${Math.floor(210 + Math.random() * 700)}`,
          employeeId: newEmp.id,
          type: 'New Asset',
          category: 'Laptop',
          itemLabel: 'Onboarding Kit (Laptop + Accessories)',
          priority: 'High',
          reason: `Auto-requested during onboarding of ${newEmp.name}`,
          status: 'Pending IT',
          createdAt: new Date().toISOString().slice(0, 10),
          updatedAt: new Date().toISOString().slice(0, 10),
        }
        setAssetRequests((prev) => [kitReq, ...prev])
        logSecurityEvent('Onboarding Kit Requested', `${kitReq.id} queued for IT Admin (${newEmp.id}).`)
      }
      return newEmp
    },
    [employees.length, logSecurityEvent]
  )

  const updateLeaveStatus = useCallback((id: string, status: ApprovalStatus) => {
    setLeaveRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status } : req))
    )
  }, [])

  const applyLeave = useCallback((input: NewLeaveInput): LeaveRequest => {
    const start = new Date(input.startDate)
    const end = new Date(input.endDate)
    const diffDays = Math.max(
      1,
      Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1
    )
    const req: LeaveRequest = {
      id: `LV-${Math.floor(210 + Math.random() * 700)}`,
      employeeId: input.employeeId,
      type: input.type,
      startDate: input.startDate,
      endDate: input.endDate,
      days: Number.isNaN(diffDays) ? 1 : diffDays,
      reason: input.reason.trim() || 'Personal time off',
      status: 'Pending',
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setLeaveRequests((prev) => [req, ...prev])
    return req
  }, [])

  const updatePayrollStatus = useCallback((id: string, status: ApprovalStatus) => {
    setPayrollInputs((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status } : item))
    )
  }, [])

  const updateAccessRequest = useCallback(
    (
      id: string,
      status: 'Approved' | 'Revoked',
      assignedRole: UserRole | 'pending-readonly'
    ) => {
      setAccessRequests((prev) =>
        prev.map((req) =>
          req.id === id ? { ...req, status, assignedRole } : req
        )
      )
      logSecurityEvent(
        `SSO Request ${status}`,
        `Request ${id} updated with role: ${assignedRole}.`
      )
    },
    [logSecurityEvent]
  )

  const toggleCheckIn = useCallback((employeeId: string) => {
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).toUpperCase()
    setEmployees((prev) =>
      prev.map((emp) =>
        emp.id === employeeId
          ? {
              ...emp,
              checkedInToday: !emp.checkedInToday,
              checkInTime: !emp.checkedInToday ? nowTime : emp.checkInTime,
            }
          : emp
      )
    )
  }, [])

  const enrollFace = useCallback(
    (enrollment: FaceEnrollment) => {
      setFaceEnrollments((prev) => ({ ...prev, [enrollment.employeeId]: enrollment }))
      logSecurityEvent('Face Enrolled', `Reference template saved for ${enrollment.employeeId}.`)
    },
    [logSecurityEvent]
  )

  const resetFaceEnrollment = useCallback(
    (employeeId: string) => {
      setFaceEnrollments((prev) => {
        const next = { ...prev }
        delete next[employeeId]
        return next
      })
      logSecurityEvent('Face Data Deleted', `Enrolled face reference cleared for ${employeeId}.`)
    },
    [logSecurityEvent]
  )

  const recordAttendancePunch = useCallback(
    (punchInput: Omit<AttendancePunch, 'id'>): AttendancePunch => {
      const created: AttendancePunch = {
        ...punchInput,
        id: `PN-${Math.floor(510 + Math.random() * 480)}`,
      }
      setAttendancePunches((prev) => [created, ...prev])
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === created.employeeId
            ? {
                ...emp,
                checkedInToday: created.type === 'check-in',
                checkInTime: created.type === 'check-in' ? created.timestamp : emp.checkInTime,
              }
            : emp
        )
      )
      return created
    },
    []
  )

  const updatePunchApproval = useCallback((id: string, status: ApprovalStatus) => {
    setAttendancePunches((prev) =>
      prev.map((p) => (p.id === id ? { ...p, approvalStatus: status } : p))
    )
  }, [])

  const updateGeofence = useCallback(
    (id: string, patch: Partial<Omit<OfficeGeofence, 'id'>>) => {
      setGeofences((prev) =>
        prev.map((gf) => (gf.id === id ? { ...gf, ...patch } : gf))
      )
    },
    []
  )

  const updateUserConsent = useCallback(
    (
      employeeId: string,
      patch: Partial<Pick<UserConsentState, 'punchLocationConsent' | 'voiceInputConsent'>>
    ) => {
      setUserConsents((prev) => {
        const existing = prev[employeeId] ?? {
          punchLocationConsent: true,
          voiceInputConsent: true,
          updatedAt: new Date().toISOString().slice(0, 10),
        }
        return {
          ...prev,
          [employeeId]: {
            ...existing,
            ...patch,
            updatedAt: new Date().toISOString().slice(0, 10),
          },
        }
      })
      const label =
        patch.punchLocationConsent !== undefined
          ? `Punch Location Consent ${patch.punchLocationConsent ? 'enabled' : 'withdrawn'}`
          : `Voice Input Consent ${patch.voiceInputConsent ? 'enabled' : 'withdrawn'}`
      logSecurityEvent('Consent Updated', `${label} for ${employeeId}.`)
    },
    [logSecurityEvent]
  )

  const submitPrivacyRequest = useCallback(
    (employeeId: string, type: PrivacyRequestType, message: string): PrivacyRequest => {
      const created: PrivacyRequest = {
        id: `PRV-${Math.floor(100 + Math.random() * 899)}`,
        employeeId,
        type,
        message: message.trim() || `${type} request submitted by user.`,
        status: 'Submitted',
        createdAt: new Date().toLocaleDateString('en-IN'),
      }
      setPrivacyRequests((prev) => [created, ...prev])
      logSecurityEvent('Privacy Request Submitted', `${created.id} · ${type} (${employeeId}).`)
      return created
    },
    [logSecurityEvent]
  )

  const updatePrivacyRequestStatus = useCallback(
    (id: string, status: 'Reviewed' | 'Resolved') => {
      setPrivacyRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      )
      logSecurityEvent('Privacy Request Updated', `${id} marked as ${status}.`)
    },
    [logSecurityEvent]
  )

  const appendAssetHistory = useCallback(
    (event: Omit<AssetHistoryEvent, 'id' | 'timestamp'>) => {
      const ts = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })}`
      setAssetHistory((prev) => [
        { ...event, id: `AH-${Date.now()}-${Math.floor(Math.random() * 99)}`, timestamp: ts },
        ...prev,
      ])
    },
    []
  )

  const addAsset = useCallback(
    (asset: AssetItem) => {
      setAssets((prev) => [asset, ...prev])
      appendAssetHistory({
        assetId: asset.id,
        action: 'Registered',
        actorRole: role,
        condition: asset.condition,
        damageFlag: false,
        note: `Added ${asset.brand} ${asset.model} (S/N: ${asset.serialNumber}).`,
      })
      logSecurityEvent('Asset Registered', `${asset.id} (${asset.model}) added to inventory.`)
    },
    [role, appendAssetHistory, logSecurityEvent]
  )

  const updateAsset = useCallback(
    (id: string, patch: Partial<AssetItem>) => {
      setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)))
      logSecurityEvent('Asset Updated', `${id} metadata updated.`)
    },
    [logSecurityEvent]
  )

  const assignAsset = useCallback(
    (
      assetId: string,
      employeeId: string,
      accessories: AssetAccessory[],
      condition: AssetCondition,
      note: string
    ) => {
      const today = new Date().toISOString().slice(0, 10)
      setAssets((prev) =>
        prev.map((a) =>
          a.id === assetId
            ? {
                ...a,
                status: 'Assigned' as AssetStatus,
                assignedToEmployeeId: employeeId,
                assignedDate: today,
                ackStatus: 'Pending',
                ackNote: undefined,
                condition,
                accessoriesIncluded: accessories,
              }
            : a
        )
      )
      appendAssetHistory({
        assetId,
        action: 'Assigned',
        employeeId,
        actorRole: role,
        condition,
        damageFlag: false,
        note: note.trim() || `Assigned to ${employeeId} with ${accessories.join(', ') || 'no accessories'}.`,
      })
      logSecurityEvent('Asset Assigned', `${assetId} assigned to ${employeeId} (Pending acknowledgement).`)
    },
    [role, appendAssetHistory, logSecurityEvent]
  )

  const acknowledgeAsset = useCallback(
    (assetId: string, status: 'Acknowledged' | 'Disputed', note?: string) => {
      setAssets((prev) =>
        prev.map((a) =>
          a.id === assetId ? { ...a, ackStatus: status, ackNote: note?.trim() } : a
        )
      )
      appendAssetHistory({
        assetId,
        action: status === 'Acknowledged' ? 'Receipt Confirmed' : 'Discrepancy Flagged',
        employeeId: currentUser.id,
        actorRole: role,
        condition: 'Good',
        damageFlag: status === 'Disputed',
        note: note?.trim() || (status === 'Acknowledged' ? 'Employee confirmed receipt.' : 'Discrepancy reported.'),
      })
      logSecurityEvent(
        status === 'Acknowledged' ? 'Asset Acknowledged' : 'Asset Discrepancy Flagged',
        `${assetId} marked ${status} by ${currentUser.id}.`
      )
    },
    [currentUser.id, role, appendAssetHistory, logSecurityEvent]
  )

  const returnAsset = useCallback(
    (
      assetId: string,
      nextStatus: 'In Stock' | 'In Repair' | 'Retired',
      condition: AssetCondition,
      accessoriesReturned: AssetAccessory[],
      damageFlag: boolean,
      note: string
    ) => {
      const target = assets.find((a) => a.id === assetId)
      const prevEmpId = target?.assignedToEmployeeId
      setAssets((prev) =>
        prev.map((a) =>
          a.id === assetId
            ? {
                ...a,
                status: nextStatus,
                condition,
                assignedToEmployeeId: undefined,
                assignedDate: undefined,
                ackStatus: undefined,
                ackNote: undefined,
                notes: damageFlag ? `Flagged for HR Damage Review: ${note}` : a.notes,
              }
            : a
        )
      )
      appendAssetHistory({
        assetId,
        action: `Returned → ${nextStatus}`,
        employeeId: prevEmpId,
        actorRole: role,
        condition,
        accessoriesReturned,
        damageFlag,
        note: note.trim() || `Returned from ${prevEmpId ?? 'user'}.`,
      })
      logSecurityEvent(
        damageFlag ? 'Asset Returned (Damage Review)' : 'Asset Returned',
        `${assetId} moved to ${nextStatus}${damageFlag ? ' · Flagged for HR review (no auto-deduction)' : ''}.`
      )
    },
    [assets, role, appendAssetHistory, logSecurityEvent]
  )

  const changeAssetTerminalStatus = useCallback(
    (assetId: string, status: 'Lost / Stolen' | 'Retired', reason: string) => {
      setAssets((prev) =>
        prev.map((a) =>
          a.id === assetId
            ? {
                ...a,
                status,
                assignedToEmployeeId: status === 'Retired' ? undefined : a.assignedToEmployeeId,
                notes: reason.trim(),
              }
            : a
        )
      )
      appendAssetHistory({
        assetId,
        action: `Marked ${status}`,
        actorRole: role,
        condition: status === 'Lost / Stolen' ? 'Damaged' : 'Fair',
        damageFlag: status === 'Lost / Stolen',
        note: reason.trim(),
      })
      logSecurityEvent(`Asset ${status}`, `${assetId}: ${reason.trim()}`)
    },
    [role, appendAssetHistory, logSecurityEvent]
  )

  const markAssetVerified = useCallback(
    (assetId: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setAssets((prev) => prev.map((a) => (a.id === assetId ? { ...a, lastAuditedAt: today } : a)))
      appendAssetHistory({
        assetId,
        action: 'Physical Audit Verified',
        actorRole: role,
        condition: 'Good',
        damageFlag: false,
        note: `Verified physically on ${today}.`,
      })
      logSecurityEvent('Asset Audit Verified', `${assetId} verified today.`)
    },
    [role, appendAssetHistory, logSecurityEvent]
  )

  const createAssetRequest = useCallback(
    (input: {
      employeeId: string
      type: AssetRequestType
      category: AssetCategory
      itemLabel: string
      priority: 'Low' | 'Medium' | 'High'
      reason: string
      relatedAssetId?: string
    }): AssetRequest => {
      const today = new Date().toISOString().slice(0, 10)
      const created: AssetRequest = {
        id: `AR-${Math.floor(210 + Math.random() * 750)}`,
        employeeId: input.employeeId,
        type: input.type,
        category: input.category,
        itemLabel: input.itemLabel.trim(),
        priority: input.priority,
        reason: input.reason.trim(),
        relatedAssetId: input.relatedAssetId,
        status: input.type === 'Repair / Issue' ? 'Pending IT' : 'Pending Manager',
        createdAt: today,
        updatedAt: today,
      }
      setAssetRequests((prev) => [created, ...prev])
      logSecurityEvent('Asset Request Created', `${created.id} · ${created.itemLabel} (${created.employeeId}).`)
      return created
    },
    [logSecurityEvent]
  )

  const updateAssetRequestStatus = useCallback(
    (id: string, status: AssetRequestStatus, note?: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setAssetRequests((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status, updatedAt: today, resolutionNote: note ?? r.resolutionNote } : r
        )
      )
      logSecurityEvent('Asset Request Updated', `${id} → ${status}.`)
    },
    [logSecurityEvent]
  )

  const createMaintenanceTicket = useCallback(
    (input: {
      assetId: string
      reportedByEmployeeId: string
      issueSummary: string
      vendorName: string
      estimatedCostINR: number
      expectedReturnDate: string
    }): MaintenanceTicket => {
      const created: MaintenanceTicket = {
        id: `MT-${Math.floor(310 + Math.random() * 680)}`,
        assetId: input.assetId,
        reportedByEmployeeId: input.reportedByEmployeeId,
        issueSummary: input.issueSummary.trim(),
        vendorName: input.vendorName.trim() || 'Authorized Service Center',
        estimatedCostINR: input.estimatedCostINR,
        expectedReturnDate: input.expectedReturnDate,
        status: 'Open',
        createdAt: new Date().toISOString().slice(0, 10),
      }
      setMaintenanceTickets((prev) => [created, ...prev])
      setAssets((prev) =>
        prev.map((a) => (a.id === input.assetId ? { ...a, status: 'In Repair', condition: 'Damaged' } : a))
      )
      appendAssetHistory({
        assetId: input.assetId,
        action: 'Repair Ticket Opened',
        employeeId: input.reportedByEmployeeId,
        actorRole: role,
        condition: 'Damaged',
        damageFlag: true,
        note: input.issueSummary.trim(),
      })
      logSecurityEvent('Repair Ticket Opened', `${created.id} for ${input.assetId}.`)
      return created
    },
    [role, appendAssetHistory, logSecurityEvent]
  )

  const updateMaintenanceStatus = useCallback(
    (
      id: string,
      status: MaintenanceStatus,
      returnAssetStatus?: 'In Stock' | 'Assigned' | 'Retired',
      note?: string
    ) => {
      const ticket = maintenanceTickets.find((t) => t.id === id)
      setMaintenanceTickets((prev) =>
        prev.map((t) =>
          t.id === id ? { ...t, status, resolutionNote: note ?? t.resolutionNote } : t
        )
      )
      if (ticket && status === 'Closed' && returnAssetStatus) {
        setAssets((prev) =>
          prev.map((a) =>
            a.id === ticket.assetId
              ? {
                  ...a,
                  status: returnAssetStatus,
                  condition: returnAssetStatus === 'Retired' ? 'Fair' : 'Good',
                  assignedToEmployeeId:
                    returnAssetStatus === 'Assigned' ? a.assignedToEmployeeId : undefined,
                }
              : a
          )
        )
        appendAssetHistory({
          assetId: ticket.assetId,
          action: `Repair Closed → ${returnAssetStatus}`,
          actorRole: role,
          condition: returnAssetStatus === 'Retired' ? 'Fair' : 'Good',
          damageFlag: false,
          note: note?.trim() || `Maintenance ticket ${id} resolved.`,
        })
      }
      logSecurityEvent('Repair Status Updated', `${id} → ${status}.`)
    },
    [maintenanceTickets, role, appendAssetHistory, logSecurityEvent]
  )

  const addSoftwareLicense = useCallback(
    (license: Omit<SoftwareLicense, 'id'>) => {
      const id = `LIC-${Math.floor(410 + Math.random() * 580)}`
      setSoftwareLicenses((prev) => [{ ...license, id }, ...prev])
      logSecurityEvent('License Added', `${id} · ${license.name} (${license.totalSeats} seats).`)
    },
    [logSecurityEvent]
  )

  const addLicenseSeats = useCallback(
    (id: string, delta: number) => {
      setSoftwareLicenses((prev) =>
        prev.map((lic) =>
          lic.id === id
            ? { ...lic, totalSeats: Math.max(lic.assignedEmployeeIds.length, lic.totalSeats + delta) }
            : lic
        )
      )
      logSecurityEvent('License Seats Updated', `${id} seat capacity adjusted by ${delta > 0 ? `+${delta}` : delta}.`)
    },
    [logSecurityEvent]
  )

  const toggleLicenseSeat = useCallback(
    (licenseId: string, employeeId: string) => {
      setSoftwareLicenses((prev) =>
        prev.map((lic) => {
          if (lic.id !== licenseId) return lic
          const exists = lic.assignedEmployeeIds.includes(employeeId)
          if (exists) {
            return {
              ...lic,
              assignedEmployeeIds: lic.assignedEmployeeIds.filter((id) => id !== employeeId),
            }
          }
          if (lic.assignedEmployeeIds.length >= lic.totalSeats) return lic
          return {
            ...lic,
            assignedEmployeeIds: [...lic.assignedEmployeeIds, employeeId],
          }
        })
      )
      logSecurityEvent('License Seat Toggled', `${licenseId} updated for ${employeeId}.`)
    },
    [logSecurityEvent]
  )

  const upsertAnnouncement = useCallback(
    (
      item: Omit<Announcement, 'id' | 'createdAt' | 'updatedAt' | 'version'> & {
        id?: string
        bumpVersion?: boolean
      }
    ): Announcement => {
      const nowIso = new Date().toISOString()
      if (item.id) {
        let updated: Announcement | null = null
        setAnnouncements((prev) =>
          prev.map((a) => {
            if (a.id !== item.id) return a
            const nextVer = item.bumpVersion ? a.version + 1 : a.version
            updated = {
              ...a,
              ...item,
              id: a.id,
              version: nextVer,
              createdAt: a.createdAt,
              updatedAt: nowIso,
            }
            return updated
          })
        )
        logSecurityEvent(
          item.bumpVersion ? 'Announcement Updated (v+1)' : 'Announcement Edited',
          `${item.id} · ${item.title}`
        )
        return updated ?? { ...item, id: item.id, version: 1, createdAt: nowIso, updatedAt: nowIso }
      }
      const newId = `HQ-ANN-${Math.floor(320 + Math.random() * 650)}`
      const created: Announcement = {
        ...item,
        id: newId,
        version: 1,
        createdAt: nowIso,
        updatedAt: nowIso,
      }
      setAnnouncements((prev) => [created, ...prev])
      logSecurityEvent(
        `Announcement ${created.status}`,
        `${created.id} · ${created.title} (${created.audienceType})`
      )
      return created
    },
    [logSecurityEvent]
  )

  const togglePinAnnouncement = useCallback(
    (id: string) => {
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === id ? { ...a, pinned: !a.pinned } : a))
      )
      logSecurityEvent('Announcement Pin Toggled', `${id} pin status updated.`)
    },
    [logSecurityEvent]
  )

  const archiveAnnouncement = useCallback(
    (id: string) => {
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'Archived', pinned: false } : a))
      )
      logSecurityEvent('Announcement Archived', `${id} moved to archive.`)
    },
    [logSecurityEvent]
  )

  const publishAnnouncementNow = useCallback(
    (id: string) => {
      const nowIso = new Date().toISOString()
      setAnnouncements((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'Published', publishAt: nowIso, updatedAt: nowIso } : a))
      )
      logSecurityEvent('Announcement Published', `${id} published immediately.`)
    },
    [logSecurityEvent]
  )

  const duplicateAnnouncement = useCallback(
    (id: string) => {
      const src = announcements.find((a) => a.id === id)
      if (!src) return
      const nowIso = new Date().toISOString()
      const copyId = `HQ-ANN-${Math.floor(320 + Math.random() * 650)}`
      setAnnouncements((prev) => [
        {
          ...src,
          id: copyId,
          title: `${src.title} (Copy)`,
          status: 'Draft',
          pinned: false,
          version: 1,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        ...prev,
      ])
      logSecurityEvent('Announcement Duplicated', `${id} → ${copyId} (Draft).`)
    },
    [announcements, logSecurityEvent]
  )

  const markAnnouncementRead = useCallback(
    (announcementId: string, employeeId: string, isRead: boolean) => {
      const ts = new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      setAnnouncementReceipts((prev) => {
        const idx = prev.findIndex(
          (r) => r.announcementId === announcementId && r.employeeId === employeeId
        )
        if (idx === -1) {
          if (!isRead) return prev
          return [...prev, { announcementId, employeeId, readAt: ts }]
        }
        const next = [...prev]
        next[idx] = { ...next[idx], readAt: isRead ? next[idx].readAt ?? ts : undefined }
        return next
      })
    },
    []
  )

  const acknowledgeAnnouncement = useCallback(
    (announcementId: string, employeeId: string) => {
      const ann = announcements.find((a) => a.id === announcementId)
      const version = ann?.version ?? 1
      const ts = new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      setAnnouncementReceipts((prev) => {
        const idx = prev.findIndex(
          (r) => r.announcementId === announcementId && r.employeeId === employeeId
        )
        if (idx === -1) {
          return [
            ...prev,
            { announcementId, employeeId, readAt: ts, acknowledgedAt: ts, acknowledgedVersion: version },
          ]
        }
        const next = [...prev]
        next[idx] = {
          ...next[idx],
          readAt: next[idx].readAt ?? ts,
          acknowledgedAt: ts,
          acknowledgedVersion: version,
        }
        return next
      })
      logSecurityEvent('Announcement Acknowledged', `${announcementId} (v${version}) by ${employeeId}.`)
    },
    [announcements, logSecurityEvent]
  )

  const toggleAnnouncementReaction = useCallback(
    (announcementId: string, employeeId: string, emoji: AnnouncementEmoji) => {
      setAnnouncementReactions((prev) => {
        const exists = prev.some(
          (r) =>
            r.announcementId === announcementId &&
            r.employeeId === employeeId &&
            r.emoji === emoji
        )
        if (exists) {
          return prev.filter(
            (r) =>
              !(
                r.announcementId === announcementId &&
                r.employeeId === employeeId &&
                r.emoji === emoji
              )
          )
        }
        return [...prev, { announcementId, employeeId, emoji }]
      })
    },
    []
  )

  const addAnnouncementComment = useCallback(
    (announcementId: string, text: string) => {
      const trimmed = text.trim()
      if (!trimmed) return
      const ts = new Date().toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      setAnnouncementComments((prev) => [
        ...prev,
        {
          id: `CM-${Date.now()}`,
          announcementId,
          employeeId: currentUser.id,
          authorName: currentUser.name,
          authorRole: role,
          text: trimmed,
          createdAt: ts,
        },
      ])
    },
    [currentUser.id, currentUser.name, role]
  )

  const togglePinCommentAnswer = useCallback(
    (commentId: string) => {
      setAnnouncementComments((prev) =>
        prev.map((c) => (c.id === commentId ? { ...c, isPinnedAnswer: !c.isPinnedAnswer } : c))
      )
      logSecurityEvent('Comment Moderated', `Pinned answer toggled for ${commentId}.`)
    },
    [logSecurityEvent]
  )

  const sendAnnouncementReminders = useCallback(
    (announcementId: string, employeeIds: string[]) => {
      const ts = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      })
      setAnnouncementReceipts((prev) => {
        const next = [...prev]
        for (const empId of employeeIds) {
          const idx = next.findIndex(
            (r) => r.announcementId === announcementId && r.employeeId === empId
          )
          if (idx === -1) {
            next.push({ announcementId, employeeId: empId, reminderSentAt: ts })
          } else {
            next[idx] = { ...next[idx], reminderSentAt: ts }
          }
        }
        return next
      })
      logSecurityEvent(
        'Unread Reminder Sent',
        `In-app demo reminder sent for ${announcementId} to ${employeeIds.length} member(s).`
      )
    },
    [logSecurityEvent]
  )

  const saveCustomReport = useCallback(
    (report: Omit<SavedReport, 'id' | 'createdAt'>): SavedReport => {
      const created: SavedReport = {
        ...report,
        id: `RPT-${Math.floor(110 + Math.random() * 880)}`,
        createdAt: new Date().toISOString().slice(0, 10),
      }
      setSavedReports((prev) => [created, ...prev])
      logSecurityEvent(
        'Custom Report Saved',
        `${created.id} · ${created.name} (${created.dataset})`
      )
      return created
    },
    [logSecurityEvent]
  )

  const deleteSavedReport = useCallback(
    (id: string) => {
      setSavedReports((prev) => prev.filter((r) => r.id !== id))
      logSecurityEvent('Custom Report Deleted', `${id} removed from saved templates.`)
    },
    [logSecurityEvent]
  )

  const togglePinSavedReport = useCallback(
    (id: string) => {
      setSavedReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, pinnedToDashboard: !r.pinnedToDashboard } : r))
      )
      logSecurityEvent('Report Pin Toggled', `${id} dashboard pin toggled.`)
    },
    [logSecurityEvent]
  )

  const addAnalyticsHistoryItem = useCallback((prompt: string, title: string) => {
    const ts = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    setAnalyticsHistory((prev) => [
      { id: `AQ-${Date.now()}`, prompt, title, timestamp: ts },
      ...prev.slice(0, 9),
    ])
  }, [])

  const addPayrollInput = useCallback(
    (input: {
      employeeId: string
      type: PayrollInputType
      reason: string
      quantity: string
      amount: number
    }) => {
      const created: PayrollInput = {
        id: `PR-${Math.floor(310 + Math.random() * 680)}`,
        employeeId: input.employeeId,
        type: input.type,
        reason: input.reason.trim(),
        quantity: input.quantity.trim() || '1 unit',
        amount: Math.max(0, input.amount),
        status: 'Pending',
        date: new Date().toISOString().slice(0, 10),
      }
      setPayrollInputs((prev) => [created, ...prev])
      logSecurityEvent('Variable Input Added', `${created.id} · ${created.type} (${created.employeeId}).`)
    },
    [logSecurityEvent]
  )

  const createPayrollRun = useCallback(
    (monthLabel: string, cutoffDate: string, payDate: string): PayrollRun => {
      const created: PayrollRun = {
        id: `PR-${Date.now().toString().slice(-6)}`,
        monthLabel: monthLabel.trim(),
        cutoffDate,
        payDate,
        status: 'Draft',
        selectedEmployeeIds: employees.map((e) => e.id),
      }
      setPayrollRuns((prev) => [created, ...prev])
      logSecurityEvent('Payroll Run Created', `${created.id} · ${created.monthLabel}.`)
      return created
    },
    [employees, logSecurityEvent]
  )

  const updatePayrollRunStatus = useCallback(
    (id: string, status: PayrollRunStatus, note?: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setPayrollRuns((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status,
                submittedByRole: status === 'Pending Approval' ? role : r.submittedByRole,
                approvedByRole: status === 'Approved' ? role : r.approvedByRole,
                approvedAt: status === 'Approved' ? today : r.approvedAt,
                lockedAt: status === 'Locked' ? today : r.lockedAt,
                notes: note ?? r.notes,
              }
            : r
        )
      )
      logSecurityEvent(`Payroll Run ${status}`, `${id}${note ? ` · ${note}` : ''}.`)
    },
    [role, logSecurityEvent]
  )

  const publishPayrollRunPayslips = useCallback(
    (id: string, published: boolean) => {
      setPayrollRuns((prev) => prev.map((r) => (r.id === id ? { ...r, published } : r)))
      logSecurityEvent(
        published ? 'Payslips Published' : 'Payslips Unpublished',
        `${id} visibility updated.`
      )
    },
    [logSecurityEvent]
  )

  const updateEmployeeBankInfo = useCallback(
    (employeeId: string, info: EmployeeBankInfo) => {
      setEmployeeBankInfo((prev) => ({ ...prev, [employeeId]: info }))
      logSecurityEvent('Bank/PAN Updated', `Disbursement details updated for ${employeeId}.`)
    },
    [logSecurityEvent]
  )

  const submitReimbursement = useCallback(
    (input: Omit<ReimbursementClaim, 'id' | 'status'>) => {
      const created: ReimbursementClaim = {
        ...input,
        id: `RMB-${Math.floor(510 + Math.random() * 480)}`,
        status: 'Pending Manager',
      }
      setReimbursements((prev) => [created, ...prev])
      logSecurityEvent('Reimbursement Submitted', `${created.id} · ${created.category} (${created.employeeId}).`)
    },
    [logSecurityEvent]
  )

  const updateReimbursementStatus = useCallback(
    (id: string, status: ReimbursementStatus, note?: string) => {
      setReimbursements((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status, approverNote: note ?? c.approverNote } : c))
      )
      logSecurityEvent('Reimbursement Decision', `${id} → ${status}.`)
    },
    [logSecurityEvent]
  )

  const proposeSalaryRevision = useCallback(
    (input: Omit<SalaryRevision, 'id' | 'status' | 'incrementPct'>) => {
      const inc =
        input.previousCTC > 0
          ? Number((((input.newCTC - input.previousCTC) / input.previousCTC) * 100).toFixed(1))
          : 0
      const created: SalaryRevision = {
        ...input,
        id: `REV-${Math.floor(610 + Math.random() * 380)}`,
        incrementPct: inc,
        status: 'Pending Approval',
      }
      setSalaryRevisions((prev) => [created, ...prev])
      logSecurityEvent('Salary Revision Proposed', `${created.id} · ${created.employeeId} (+${inc}%).`)
    },
    [logSecurityEvent]
  )

  const updateSalaryRevisionStatus = useCallback(
    (id: string, status: SalaryRevision['status']) => {
      const rev = salaryRevisions.find((r) => r.id === id)
      setSalaryRevisions((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status, approvedByRole: status === 'Approved' ? role : r.approvedByRole } : r
        )
      )
      if (rev && (status === 'Approved' || status === 'Applied')) {
        setEmployees((prev) =>
          prev.map((e) => (e.id === rev.employeeId ? { ...e, annualCtc: rev.newCTC } : e))
        )
      }
      logSecurityEvent('Salary Revision Updated', `${id} → ${status}.`)
    },
    [salaryRevisions, role, logSecurityEvent]
  )

  const updateFinalSettlement = useCallback(
    (id: string, patch: Partial<FinalSettlement>) => {
      setFinalSettlements((prev) =>
        prev.map((f) => {
          if (f.id !== id) return f
          const merged = { ...f, ...patch }
          const net =
            merged.earnedSalaryINR +
            merged.leaveEncashmentINR +
            merged.pendingReimbursementsINR +
            merged.pendingBonusINR +
            merged.gratuityEstimateINR -
            merged.noticeRecoveryINR -
            merged.assetRecoveryINR -
            merged.otherDeductionsINR -
            merged.tdsAdjustmentINR
          return { ...merged, netSettlementINR: net }
        })
      )
      logSecurityEvent('FnF Settlement Updated', `${id} updated.`)
    },
    [logSecurityEvent]
  )

  const updateStatutoryRules = useCallback(
    (patch: Partial<StatutoryRuleConfig>) => {
      setStatutoryRules((prev) => ({ ...prev, ...patch }))
      logSecurityEvent('Statutory Rules Updated', 'Indicative EPF/ESI/PT settings modified.')
    },
    [logSecurityEvent]
  )

  const updateSalaryStructure = useCallback(
    (id: string, patch: Partial<SalaryStructure>) => {
      setSalaryStructures((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
      )
      logSecurityEvent('Salary Structure Updated', `${id} template modified.`)
    },
    [logSecurityEvent]
  )

  const upsertTaxDeclaration = useCallback(
    (decl: TaxDeclaration) => {
      setTaxDeclarations((prev) => {
        const idx = prev.findIndex((d) => d.employeeId === decl.employeeId)
        if (idx === -1) return [decl, ...prev]
        const next = [...prev]
        next[idx] = decl
        return next
      })
      logSecurityEvent('Tax Declaration Updated', `${decl.employeeId} (${decl.regime} · ${decl.status}).`)
    },
    [logSecurityEvent]
  )

  const updateLetterheadConfig = useCallback(
    (patch: Partial<LetterheadConfig>) => {
      setLetterheadConfig((prev) => ({ ...prev, ...patch }))
      logSecurityEvent(
        'Letterhead Updated',
        `Brand/letterhead settings updated by ${ROLE_META[role].label}.`
      )
    },
    [logSecurityEvent, role]
  )

  const saveDocumentTemplate = useCallback(
    (tpl: DocumentTemplate) => {
      setDocumentTemplates((prev) => {
        const idx = prev.findIndex((t) => t.id === tpl.id)
        if (idx === -1) return [tpl, ...prev]
        const next = [...prev]
        next[idx] = tpl
        return next
      })
      logSecurityEvent('Document Template Saved', `${tpl.name} (${tpl.category}).`)
    },
    [logSecurityEvent]
  )

  const deleteDocumentTemplate = useCallback(
    (id: string) => {
      setDocumentTemplates((prev) => prev.filter((t) => t.id !== id || t.isBuiltIn))
      logSecurityEvent('Document Template Deleted', `Custom template ${id} deleted.`)
    },
    [logSecurityEvent]
  )

  const resetDocumentTemplate = useCallback(
    (id: string) => {
      const original = BUILTIN_DOCUMENT_TEMPLATES.find((t) => t.id === id)
      if (!original) return
      setDocumentTemplates((prev) => prev.map((t) => (t.id === id ? original : t)))
      logSecurityEvent('Document Template Reset', `Restored built-in template ${original.name}.`)
    },
    [logSecurityEvent]
  )

  const getNextDocSequence = useCallback(() => {
    return 101 + issuedDocuments.length
  }, [issuedDocuments.length])

  const saveIssuedDocument = useCallback(
    (doc: IssuedDocument) => {
      setIssuedDocuments((prev) => {
        const idx = prev.findIndex((d) => d.id === doc.id)
        if (idx === -1) return [doc, ...prev]
        const next = [...prev]
        next[idx] = doc
        return next
      })
      logSecurityEvent(
        `Document ${doc.status}`,
        `${doc.refNumber} · ${doc.documentType} for ${doc.recipientName}.`
      )
    },
    [logSecurityEvent]
  )

  const updateIssuedDocumentStatus = useCallback(
    (id: string, status: IssuedDocumentStatus, note?: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setIssuedDocuments((prev) =>
        prev.map((d) => {
          if (d.id !== id) return d
          return {
            ...d,
            status,
            issuedDate: status === 'Issued' ? today : d.issuedDate,
            approvedByRole:
              status === 'Issued' && !d.approvedByRole ? role : d.approvedByRole,
            revokeReason: status === 'Revoked' ? note : d.revokeReason,
            notes: note && status !== 'Revoked' ? note : d.notes,
          }
        })
      )
      logSecurityEvent(`Document ${status}`, `${id}${note ? ` — ${note}` : ''}.`)
    },
    [logSecurityEvent, role]
  )

  const upsertIdCard = useCallback(
    (card: EmployeeIdCard) => {
      setIdCards((prev) => {
        const idx = prev.findIndex((c) => c.id === card.id)
        if (idx === -1) return [card, ...prev]
        const next = [...prev]
        next[idx] = card
        return next
      })
      logSecurityEvent('ID Card Saved', `${card.cardNumber} (${card.status} v${card.version}).`)
    },
    [logSecurityEvent]
  )

  const issueOrReissueIdCard = useCallback(
    (card: EmployeeIdCard, revokeReason?: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setIdCards((prev) => {
        let nextVersion = 1
        const updated = prev.map((existing) => {
          if (existing.employeeId === card.employeeId && existing.status === 'Active' && existing.id !== card.id) {
            nextVersion = Math.max(nextVersion, existing.version + 1)
            return {
              ...existing,
              status: 'Revoked' as const,
              revokeReason: revokeReason || 'Superseded by reissued card.',
            }
          }
          return existing
        })
        const finalCard: EmployeeIdCard = {
          ...card,
          status: 'Active',
          version: Math.max(card.version, nextVersion),
          issuedAt: today,
        }
        const idx = updated.findIndex((c) => c.id === finalCard.id)
        if (idx === -1) return [finalCard, ...updated]
        const next = [...updated]
        next[idx] = finalCard
        return next
      })
      logSecurityEvent(
        'ID Card Issued',
        `${card.cardNumber} issued for ${card.employeeId}${revokeReason ? ` (Reissue: ${revokeReason})` : ''}.`
      )
    },
    [logSecurityEvent]
  )

  const revokeIdCard = useCallback(
    (cardId: string, reason: string) => {
      setIdCards((prev) =>
        prev.map((c) => (c.id === cardId ? { ...c, status: 'Revoked', revokeReason: reason } : c))
      )
      logSecurityEvent('ID Card Revoked', `${cardId}: ${reason}.`)
    },
    [logSecurityEvent]
  )

  const createDocumentRequest = useCallback(
    (input: {
      employeeId: string
      requestedType: DocumentRequestType
      purposeNote: string
      includeSalaryFlag: boolean
      urgency: 'Normal' | 'Urgent'
    }): DocumentRequest => {
      const today = new Date().toISOString().slice(0, 10)
      const req: DocumentRequest = {
        id: `DR-${301 + documentRequests.length}`,
        employeeId: input.employeeId,
        requestedType: input.requestedType,
        purposeNote: input.purposeNote.trim(),
        includeSalaryFlag: input.includeSalaryFlag,
        urgency: input.urgency,
        status: 'Pending',
        createdAt: today,
        updatedAt: today,
      }
      setDocumentRequests((prev) => [req, ...prev])
      logSecurityEvent('Document Request Submitted', `${req.id} · ${req.requestedType} by ${req.employeeId}.`)
      return req
    },
    [documentRequests.length, logSecurityEvent]
  )

  const updateDocumentRequestStatus = useCallback(
    (
      id: string,
      status: DocumentRequestStatus,
      resolutionNote?: string,
      linkedIssuedDocId?: string
    ) => {
      const today = new Date().toISOString().slice(0, 10)
      setDocumentRequests((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status,
                resolutionNote: resolutionNote ?? r.resolutionNote,
                linkedIssuedDocId: linkedIssuedDocId ?? r.linkedIssuedDocId,
                updatedAt: today,
              }
            : r
        )
      )
      logSecurityEvent('Document Request Updated', `${id} marked ${status}.`)
    },
    [logSecurityEvent]
  )

  const upsertJobRequisition = useCallback(
    (req: JobRequisition) => {
      setJobRequisitions((prev) => {
        const idx = prev.findIndex((r) => r.id === req.id)
        if (idx === -1) return [req, ...prev]
        const next = [...prev]
        next[idx] = req
        return next
      })
      logSecurityEvent('Requisition Saved', `${req.id} · ${req.title} (${req.status}).`)
    },
    [logSecurityEvent]
  )

  const updateRequisitionStatus = useCallback(
    (
      id: string,
      patch: Partial<Pick<JobRequisition, 'status' | 'approvalStatus' | 'publishOnCareers' | 'approvedByRole'>>
    ) => {
      setJobRequisitions((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
      logSecurityEvent('Requisition Updated', `${id}: ${JSON.stringify(patch)}`)
    },
    [logSecurityEvent]
  )

  const addCandidate = useCallback(
    (cand: Omit<CandidateApplication, 'id'>): CandidateApplication => {
      const created: CandidateApplication = {
        ...cand,
        id: `CAN-${930 + candidates.length}`,
      }
      setCandidates((prev) => [created, ...prev])
      logSecurityEvent(
        cand.source === 'Referral' ? 'Referral Submitted' : 'Candidate Added',
        `${created.name} applied to ${created.requisitionId} (${created.source}).`
      )
      return created
    },
    [candidates.length, logSecurityEvent]
  )

  const moveCandidateStage = useCallback(
    (
      id: string,
      stage: CandidateStage,
      extra?: {
        rejectionReason?: string
        declineReason?: CandidateApplication['declineReason']
        statusNote?: string
      }
    ) => {
      const today = new Date().toISOString().slice(0, 10)
      setCandidates((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c
          return {
            ...c,
            stage,
            stageEnteredAt: today,
            hiredAt: stage === 'Hired' ? today : c.hiredAt,
            offeredAt: stage === 'Offer Extended' ? today : c.offeredAt,
            rejectionReason: extra?.rejectionReason ?? c.rejectionReason,
            declineReason: extra?.declineReason ?? c.declineReason,
            statusNote: extra?.statusNote ?? c.statusNote,
          }
        })
      )
      logSecurityEvent('Candidate Stage Moved', `${id} → ${stage}.`)
    },
    [logSecurityEvent]
  )

  const markCandidateConverted = useCallback(
    (candidateId: string, employeeId: string) => {
      setCandidates((prev) =>
        prev.map((c) => (c.id === candidateId ? { ...c, stage: 'Hired', convertedEmployeeId: employeeId } : c))
      )
      logSecurityEvent('Candidate Converted to Employee', `${candidateId} → ${employeeId}.`)
    },
    [logSecurityEvent]
  )

  const scheduleInterview = useCallback(
    (round: Omit<InterviewRound, 'id'>): InterviewRound => {
      const created: InterviewRound = {
        ...round,
        id: `INT-${506 + interviews.length}`,
      }
      setInterviews((prev) => [created, ...prev])
      logSecurityEvent('Interview Scheduled', `${created.id} (${created.mode}) for ${created.candidateId}.`)
      return created
    },
    [interviews.length, logSecurityEvent]
  )

  const updateInterviewStatus = useCallback(
    (id: string, status: InterviewRound['status'], linkedVisitorPassId?: string) => {
      setInterviews((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, status, linkedVisitorPassId: linkedVisitorPassId ?? r.linkedVisitorPassId }
            : r
        )
      )
      logSecurityEvent('Interview Updated', `${id} marked ${status}.`)
    },
    [logSecurityEvent]
  )

  const submitScorecard = useCallback(
    (card: Omit<InterviewScorecard, 'id' | 'submittedAt'>) => {
      const created: InterviewScorecard = {
        ...card,
        id: `SC-${705 + scorecards.length}`,
        submittedAt: new Date().toISOString().slice(0, 10),
      }
      setScorecards((prev) => [created, ...prev])
      setInterviews((prev) =>
        prev.map((i) => (i.id === card.interviewId ? { ...i, status: 'Completed' } : i))
      )
      logSecurityEvent('Scorecard Submitted', `${created.candidateId} · ${created.recommendation}.`)
    },
    [scorecards.length, logSecurityEvent]
  )

  const upsertOffer = useCallback(
    (offer: OfferRecord) => {
      setOffers((prev) => {
        const idx = prev.findIndex((o) => o.id === offer.id)
        if (idx === -1) return [offer, ...prev]
        const next = [...prev]
        next[idx] = offer
        return next
      })
      logSecurityEvent('Offer Saved', `${offer.id} for ${offer.candidateId} (${offer.status}).`)
    },
    [logSecurityEvent]
  )

  const updateOfferStatus = useCallback(
    (
      id: string,
      status: OfferStatus,
      declineReason?: OfferRecord['declineReason'],
      linkedIssuedDocId?: string
    ) => {
      const today = new Date().toISOString().slice(0, 10)
      const target = offers.find((o) => o.id === id)
      setOffers((prev) =>
        prev.map((o) =>
          o.id === id
            ? {
                ...o,
                status,
                approvedByRole: status === 'Approved' ? role : o.approvedByRole,
                declineReason: declineReason ?? o.declineReason,
                linkedIssuedDocId: linkedIssuedDocId ?? o.linkedIssuedDocId,
              }
            : o
        )
      )
      if (target) {
        if (status === 'Sent') {
          setCandidates((prev) =>
            prev.map((c) =>
              c.id === target.candidateId
                ? { ...c, stage: 'Offer Extended', offeredAt: today, offerAmountINR: target.proposedAnnualCtcINR }
                : c
            )
          )
        } else if (status === 'Accepted') {
          setCandidates((prev) =>
            prev.map((c) =>
              c.id === target.candidateId ? { ...c, stage: 'Hired', hiredAt: today } : c
            )
          )
        } else if (status === 'Declined') {
          setCandidates((prev) =>
            prev.map((c) =>
              c.id === target.candidateId ? { ...c, stage: 'Declined', declineReason } : c
            )
          )
        }
      }
      logSecurityEvent('Offer Status Updated', `${id} → ${status}.`)
    },
    [offers, role, logSecurityEvent]
  )

  const addCandidateNote = useCallback(
    (note: Omit<CandidateNote, 'id' | 'timestamp'>) => {
      const created: CandidateNote = {
        ...note,
        id: `CN-${105 + candidateNotes.length}`,
        timestamp: new Date().toISOString().slice(0, 10),
      }
      setCandidateNotes((prev) => [created, ...prev])
    },
    [candidateNotes.length]
  )

  const updateRecruitmentSettings = useCallback(
    (patch: Partial<RecruitmentSettings>) => {
      setRecruitmentSettings((prev) => ({ ...prev, ...patch }))
      logSecurityEvent('Recruitment Settings Updated', `Retention/policy updated by ${ROLE_META[role].label}.`)
    },
    [logSecurityEvent, role]
  )

  const purgeExpiredRejectedCandidates = useCallback(() => {
    const cutoffMs = Date.now() - recruitmentSettings.candidateRetentionDays * 86400000
    let purged = 0
    setCandidates((prev) =>
      prev.map((c) => {
        if ((c.stage === 'Rejected' || c.stage === 'Declined') && !c.piiPurgedAt) {
          const appliedMs = new Date(c.appliedAt).getTime()
          if (appliedMs < cutoffMs) {
            purged += 1
            return {
              ...c,
              name: `Archived Candidate (${c.id})`,
              email: undefined,
              phoneE164: undefined,
              resumeFileName: undefined,
              resumeSummaryText: undefined,
              portfolioUrl: undefined,
              piiPurgedAt: new Date().toISOString().slice(0, 10),
            }
          }
        }
        return c
      })
    )
    setCandidateNotes((prev) =>
      prev.filter((n) => {
        const cand = candidates.find((c) => c.id === n.candidateId)
        if (!cand) return true
        if ((cand.stage === 'Rejected' || cand.stage === 'Declined') && new Date(cand.appliedAt).getTime() < cutoffMs) {
          return false
        }
        return true
      })
    )
    logSecurityEvent('Candidate PII Purged', `Anonymized ${purged} expired rejected/declined record(s).`)
    return purged
  }, [recruitmentSettings.candidateRetentionDays, candidates, logSecurityEvent])

  const createPerformanceCycle = useCallback(
    (cycle: PerformanceCycle) => {
      setPerformanceCycles((prev) => [cycle, ...prev])
      logSecurityEvent('Review Cycle Created', `${cycle.label} (${cycle.status}).`)
    },
    [logSecurityEvent]
  )

  const addObjectiveWithKr = useCallback(
    (
      obj: Omit<Objective, 'id' | 'createdAt'>,
      kr?: Omit<KeyResult, 'id' | 'objectiveId' | 'checkIns'>
    ) => {
      const objId = `OBJ-${120 + objectives.length}`
      const created: Objective = {
        ...obj,
        id: objId,
        createdAt: new Date().toISOString().slice(0, 10),
      }
      setObjectives((prev) => [created, ...prev])
      if (kr) {
        setKeyResults((prev) => [
          {
            ...kr,
            id: `KR-${220 + prev.length}`,
            objectiveId: objId,
            checkIns: [],
          },
          ...prev,
        ])
      }
      logSecurityEvent('OKR Created', `${objId} · ${obj.title} (${obj.level}).`)
    },
    [objectives.length, logSecurityEvent]
  )

  const checkInKeyResult = useCallback(
    (krId: string, newVal: number, confidence: KeyResultConfidence, note: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setKeyResults((prev) =>
        prev.map((k) => {
          if (k.id !== krId) return k
          return {
            ...k,
            currentValue: newVal,
            confidence,
            lastCheckInAt: today,
            checkIns: [
              {
                id: `CI-${Date.now()}`,
                previousVal: k.currentValue,
                newVal,
                confidence,
                note: note.trim(),
                authorName: currentUser.name,
                timestamp: today,
              },
              ...k.checkIns,
            ],
          }
        })
      )
      logSecurityEvent('KR Check-In', `${krId} updated to ${newVal} (${confidence}).`)
    },
    [currentUser.name, logSecurityEvent]
  )

  const updatePerformanceReview = useCallback(
    (id: string, patch: Partial<PerformanceReview>, auditAction?: string) => {
      setPerformanceReviews((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
      if (auditAction) logSecurityEvent(auditAction, `Review ${id} updated by ${ROLE_META[role].label}.`)
    },
    [logSecurityEvent, role]
  )

  const calibrateReviewRating = useCallback(
    (id: string, newRating: number, potential: 'Low' | 'Moderate' | 'High', reason: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setPerformanceReviews((prev) =>
        prev.map((r) => {
          if (r.id !== id) return r
          const prevRating = r.calibratedRating ?? r.goalScoreAuto
          return {
            ...r,
            calibratedRating: newRating,
            potentialLevel: potential,
            calibrationNote: reason,
            status: 'Calibrated',
            calibrationHistory: [
              {
                previousRating: prevRating,
                newRating,
                actorRole: role,
                reason,
                timestamp: today,
              },
              ...r.calibrationHistory,
            ],
          }
        })
      )
      logSecurityEvent('Rating Calibrated', `${id} adjusted to ${newRating} (${reason}).`)
    },
    [logSecurityEvent, role]
  )

  const createFeedbackRequest = useCallback(
    (req: Omit<FeedbackRequest, 'id' | 'status'>) => {
      setFeedbackRequests((prev) => [
        { ...req, id: `FR-${305 + prev.length}`, status: 'Open' },
        ...prev,
      ])
      logSecurityEvent('360° Request Created', `Requested for ${req.subjectEmployeeId}.`)
    },
    [logSecurityEvent]
  )

  const submitFeedbackResponse = useCallback(
    (resp: Omit<FeedbackResponse, 'id' | 'submittedAt'>) => {
      setFeedbackResponses((prev) => {
        if (prev.some((r) => r.requestId === resp.requestId && r.reviewerId === resp.reviewerId)) {
          return prev
        }
        return [
          {
            ...resp,
            id: `FRS-${Date.now()}`,
            submittedAt: new Date().toISOString().slice(0, 10),
          },
          ...prev,
        ]
      })
      logSecurityEvent('360° Response Submitted', `Feedback recorded for ${resp.requestId}.`)
    },
    [logSecurityEvent]
  )

  const postKudos = useCallback(
    (post: Omit<KudosPost, 'id' | 'createdAt' | 'reactions'>) => {
      setKudosPosts((prev) => [
        {
          ...post,
          id: `KUD-${prev.length + 1}`,
          createdAt: new Date().toISOString().slice(0, 10),
          reactions: [],
        },
        ...prev,
      ])
      logSecurityEvent('Kudos Posted', `Appreciation sent to ${post.toEmployeeId}.`)
    },
    [logSecurityEvent]
  )

  const toggleKudosReaction = useCallback(
    (kudosId: string, emoji: string) => {
      setKudosPosts((prev) =>
        prev.map((k) => {
          if (k.id !== kudosId) return k
          const exists = k.reactions.some((r) => r.employeeId === currentUser.id && r.emoji === emoji)
          return {
            ...k,
            reactions: exists
              ? k.reactions.filter((r) => !(r.employeeId === currentUser.id && r.emoji === emoji))
              : [...k.reactions, { employeeId: currentUser.id, emoji }],
          }
        })
      )
    },
    [currentUser.id]
  )

  const scheduleOneOnOne = useCallback(
    (meeting: Omit<OneOnOneMeeting, 'id'>) => {
      setOneOnOnes((prev) => [{ ...meeting, id: `1ON1-${prev.length + 1}` }, ...prev])
      logSecurityEvent('1:1 Scheduled', `${meeting.title} scheduled.`)
    },
    [logSecurityEvent]
  )

  const updateOneOnOne = useCallback((id: string, patch: Partial<OneOnOneMeeting>) => {
    setOneOnOnes((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  }, [])

  const upsertImprovementPlan = useCallback(
    (plan: ImprovementPlan) => {
      setImprovementPlans((prev) => {
        const idx = prev.findIndex((p) => p.id === plan.id)
        if (idx === -1) return [plan, ...prev]
        const next = [...prev]
        next[idx] = plan
        return next
      })
      logSecurityEvent('PIP Updated', `${plan.id} (${plan.status}) for ${plan.employeeId}.`)
    },
    [logSecurityEvent]
  )

  const togglePlugin = useCallback(
    (id: PluginId) => {
      setEnabledPlugins((prev) => {
        const next = { ...prev, [id]: !prev[id] }
        try {
          localStorage.setItem('ofc360_enabled_plugins', JSON.stringify(next))
        } catch {
          // ignore
        }
        logSecurityEvent('Plugin Toggled', `${id} turned ${next[id] ? 'ON' : 'OFF'}.`)
        return next
      })
    },
    [logSecurityEvent]
  )

  const setPluginEnabled = useCallback(
    (id: PluginId, enabled: boolean) => {
      setEnabledPlugins((prev) => {
        const next = { ...prev, [id]: enabled }
        try {
          localStorage.setItem('ofc360_enabled_plugins', JSON.stringify(next))
        } catch {
          // ignore
        }
        logSecurityEvent('Plugin Updated', `${id} set to ${enabled ? 'ON' : 'OFF'}.`)
        return next
      })
    },
    [logSecurityEvent]
  )

  const updateGreetingPrefs = useCallback((patch: Partial<GreetingPreferences>) => {
    setGreetingPrefs((prev) => {
      const next = { ...prev, ...patch }
      try {
        localStorage.setItem('ofc360_greeting_prefs', JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }, [])

  const upsertOfficeOccasion = useCallback(
    (occ: OfficeOccasion) => {
      setOfficeOccasions((prev) => {
        const idx = prev.findIndex((o) => o.id === occ.id)
        if (idx === -1) return [occ, ...prev]
        const next = [...prev]
        next[idx] = occ
        return next
      })
      logSecurityEvent('Office Occasion Updated', `${occ.title} (${occ.monthDay}).`)
    },
    [logSecurityEvent]
  )

  const updateOrgBannerNote = useCallback(
    (note: OrgGreetingBannerNote | null) => {
      setOrgBannerNote(note)
      logSecurityEvent('Org Greeting Banner Updated', note?.message ?? 'Cleared banner note.')
    },
    [logSecurityEvent]
  )

  const upsertExitCase = useCallback(
    (ec: ExitCase) => {
      setExitCases((prev) => {
        const idx = prev.findIndex((x) => x.id === ec.id)
        if (idx === -1) return [ec, ...prev]
        const next = [...prev]
        next[idx] = ec
        return next
      })
      logSecurityEvent(
        ec.confidential ? 'Confidential Exit Updated' : 'Exit Case Updated',
        `${ec.id} (${ec.status}) for ${ec.employeeId}.`
      )
    },
    [logSecurityEvent]
  )

  const updateClearanceTask = useCallback(
    (id: string, patch: Partial<ClearanceTask>) => {
      const today = new Date().toISOString().slice(0, 10)
      setClearanceTasks((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                ...patch,
                completedByRole:
                  patch.status === 'Completed' || patch.status === 'Waived' ? role : t.completedByRole,
                completedAt:
                  patch.status === 'Completed' || patch.status === 'Waived' ? today : t.completedAt,
              }
            : t
        )
      )
      logSecurityEvent('Clearance Updated', `${id} marked ${patch.status ?? 'updated'}.`)
    },
    [logSecurityEvent, role]
  )

  const addClearanceTask = useCallback(
    (task: Omit<ClearanceTask, 'id'>) => {
      setClearanceTasks((prev) => [{ ...task, id: `CLR-${300 + prev.length}` }, ...prev])
      logSecurityEvent('Clearance Task Added', `${task.department}: ${task.title}.`)
    },
    [logSecurityEvent]
  )

  const submitExitInterview = useCallback(
    (resp: Omit<ExitInterviewResponse, 'id' | 'submittedAt'>) => {
      const created: ExitInterviewResponse = {
        ...resp,
        id: `EIR-${Date.now()}`,
        submittedAt: new Date().toISOString().slice(0, 10),
      }
      setExitInterviews((prev) => [created, ...prev])
      logSecurityEvent('Exit Interview Submitted', `Survey recorded for ${resp.exitCaseId}.`)
    },
    [logSecurityEvent]
  )

  const updateOffboardingPolicy = useCallback(
    (patch: Partial<OffboardingPolicyConfig>) => {
      setOffboardingPolicy((prev) => ({ ...prev, ...patch }))
      logSecurityEvent('Offboarding Policy Updated', `Updated by ${ROLE_META[role].label}.`)
    },
    [logSecurityEvent, role]
  )

  const reassignDirectReports = useCallback(
    (fromManagerId: string, toManagerId: string) => {
      if (!toManagerId || fromManagerId === toManagerId) return
      setEmployees((prev) =>
        prev.map((e) => (e.managerId === fromManagerId ? { ...e, managerId: toManagerId } : e))
      )
      logSecurityEvent('Team Reassigned', `Reports of ${fromManagerId} reassigned to ${toManagerId}.`)
    },
    [logSecurityEvent]
  )

  const completeExitAndArchive = useCallback(
    (exitCaseId: string) => {
      const target = exitCases.find((x) => x.id === exitCaseId)
      if (!target) return
      const today = new Date().toISOString().slice(0, 10)
      setExitCases((prev) =>
        prev.map((x) =>
          x.id === exitCaseId ? { ...x, status: 'Exited / Alumni', exitCompletedAt: today } : x
        )
      )
      setFaceEnrollments((prev) => {
        const next = { ...prev }
        delete next[target.employeeId]
        return next
      })
      setEmployees((prev) =>
        prev.map((e) => (e.id === target.employeeId ? { ...e, status: 'Offboarding', checkedInToday: false } : e))
      )
      logSecurityEvent('Exit Finalized', `${exitCaseId} archived as Exited / Alumni; face template cleared.`)
    },
    [exitCases, logSecurityEvent]
  )

  const acknowledgePolicy = useCallback(
    (policyId: string, version: number) => {
      const today = new Date().toISOString().slice(0, 10)
      setPolicyAcknowledgements((prev) => {
        const filtered = prev.filter(
          (a) => !(a.policyId === policyId && a.employeeId === currentUser.id)
        )
        return [{ policyId, employeeId: currentUser.id, version, acknowledgedAt: today }, ...filtered]
      })
      logSecurityEvent('Policy Acknowledged', `${policyId} v${version} acknowledged.`)
    },
    [currentUser.id, logSecurityEvent]
  )

  const upsertPolicy = useCallback(
    (policy: GovernancePolicy) => {
      setGovernancePolicies((prev) => {
        const idx = prev.findIndex((p) => p.id === policy.id)
        if (idx === -1) return [policy, ...prev]
        const next = [...prev]
        next[idx] = policy
        return next
      })
      logSecurityEvent('Policy Updated', `${policy.id} v${policy.version} (${policy.status}).`)
    },
    [logSecurityEvent]
  )

  const recordTrainingCompletion = useCallback(
    (comp: TrainingCompletion) => {
      setTrainingCompletions((prev) => [
        comp,
        ...prev.filter((c) => !(c.trainingId === comp.trainingId && c.employeeId === comp.employeeId)),
      ])
      logSecurityEvent('Training Completed', `${comp.trainingId} passed (${comp.scorePct}%).`)
    },
    [logSecurityEvent]
  )

  const submitPoshCase = useCallback(
    (record: Omit<PoshCaseRecord, 'id' | 'submittedAt' | 'confidentialNotes'>): PoshCaseRecord => {
      const created: PoshCaseRecord = {
        ...record,
        id: `IC-2026-${String(poshCases.length + 2).padStart(2, '0')}`,
        submittedAt: new Date().toISOString().slice(0, 10),
        confidentialNotes: [],
      }
      setPoshCases((prev) => [created, ...prev])
      // Strictly log ONLY anonymized case ID — never names or allegation text
      logSecurityEvent('IC Case Submitted', `Confidential case ${created.id} logged securely.`)
      return created
    },
    [poshCases.length, logSecurityEvent]
  )

  const updatePoshCase = useCallback(
    (id: string, patch: Partial<PoshCaseRecord>) => {
      setPoshCases((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))
      logSecurityEvent('IC Case Updated', `${id} status transitioned.`)
    },
    [logSecurityEvent]
  )

  const submitGrievance = useCallback(
    (ticket: GrievanceTicket) => {
      setGrievanceTickets((prev) => [ticket, ...prev])
      // Never log anonymous reporter identity
      logSecurityEvent('Ethics Ticket Logged', `${ticket.id} (${ticket.category}).`)
    },
    [logSecurityEvent]
  )

  const updateGrievance = useCallback(
    (id: string, patch: Partial<GrievanceTicket>) => {
      const today = new Date().toISOString().slice(0, 10)
      setGrievanceTickets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: today } : t))
      )
      logSecurityEvent('Ethics Ticket Updated', `${id} → ${patch.status ?? 'reply'}.`)
    },
    [logSecurityEvent]
  )

  const submitCoiRecord = useCallback(
    (rec: Omit<ConflictOfInterestRecord, 'id' | 'submittedAt'>) => {
      setCoiRecords((prev) => [
        { ...rec, id: `COI-${prev.length + 1}`, submittedAt: new Date().toISOString().slice(0, 10) },
        ...prev,
      ])
      logSecurityEvent('CoI Disclosure Submitted', `${rec.disclosureType} (${rec.year}).`)
    },
    [logSecurityEvent]
  )

  const submitPulseResponse = useCallback(
    (resp: Omit<PulseResponse, 'submittedAt'>) => {
      const today = new Date().toISOString().slice(0, 10)
      setPulseSurveys((prev) =>
        prev.map((s) =>
          s.id === resp.surveyId
            ? { ...s, responses: [...s.responses, { ...resp, submittedAt: today }] }
            : s
        )
      )
      logSecurityEvent('Pulse Response Recorded', `Anonymous response added to ${resp.surveyId}.`)
    },
    [logSecurityEvent]
  )

  const updateCalendarItem = useCallback(
    (id: string, status: ComplianceCalendarItem['status']) => {
      setComplianceCalendar((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)))
      logSecurityEvent('Compliance Task Updated', `${id} marked ${status}.`)
    },
    [logSecurityEvent]
  )

  const updateLeavePolicy = useCallback(
    (id: string, patch: Partial<LeavePolicyRule>) => {
      setLeavePolicies((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
      logSecurityEvent('Leave Policy Updated', `${id} rules updated by ${ROLE_META[role].label}.`)
    },
    [logSecurityEvent, role]
  )

  const addHoliday = useCallback(
    (holiday: Omit<HolidayEntry, 'id'>) => {
      setHolidays((prev) => [...prev, { ...holiday, id: `H-${Date.now()}` }])
      logSecurityEvent('Holiday Added', `${holiday.name} (${holiday.date}).`)
    },
    [logSecurityEvent]
  )

  const submitCompOffClaim = useCallback(
    (workedDate: string, reason: string, expiresAt: string) => {
      setCompOffClaims((prev) => [
        {
          id: `CO-${102 + prev.length}`,
          employeeId: currentUser.id,
          workedDate,
          reason: reason.trim(),
          expiresAt,
          status: 'Pending',
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ])
      logSecurityEvent('Comp-Off Claimed', `${currentUser.id} worked ${workedDate}.`)
    },
    [currentUser.id, logSecurityEvent]
  )

  const updateCompOffStatus = useCallback(
    (id: string, status: ApprovalStatus) => {
      const target = compOffClaims.find((c) => c.id === id)
      setCompOffClaims((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)))
      if (target && status === 'Approved') {
        setLeaveLedger((prev) => [
          {
            id: `LL-${Date.now()}`,
            employeeId: target.employeeId,
            policyCode: 'CO',
            kind: 'Comp-Off Earned',
            daysDelta: 1,
            note: `Comp-Off approved for ${target.workedDate}`,
            date: new Date().toISOString().slice(0, 10),
          },
          ...prev,
        ])
      }
      logSecurityEvent('Comp-Off Updated', `${id} marked ${status}.`)
    },
    [compOffClaims, logSecurityEvent]
  )

  const runMonthlyLeaveAccrual = useCallback(
    (entries: { code: LeavePolicyRule['code']; amount: number }[]) => {
      const today = new Date().toISOString().slice(0, 10)
      const added: LeaveLedgerEntry[] = []
      employees.forEach((emp) => {
        entries.forEach((ent) => {
          added.push({
            id: `LL-${emp.id}-${ent.code}-${Date.now()}`,
            employeeId: emp.id,
            policyCode: ent.code,
            kind: 'Monthly Accrual',
            daysDelta: ent.amount,
            note: 'Automated monthly accrual run',
            date: today,
          })
        })
      })
      setLeaveLedger((prev) => [...added, ...prev])
      logSecurityEvent('Monthly Leave Accrual Run', `Credited ${added.length} ledger rows.`)
    },
    [employees, logSecurityEvent]
  )

  const withdrawLeaveRequest = useCallback(
    (id: string) => {
      setLeaveRequests((prev) => prev.filter((l) => l.id !== id))
      logSecurityEvent('Leave Withdrawn', `${id} cancelled by ${currentUser.id}.`)
    },
    [currentUser.id, logSecurityEvent]
  )

  const setRosterShift = useCallback(
    (employeeId: string, date: string, shiftTemplateId: string) => {
      setRoster((prev) => {
        const idx = prev.findIndex((r) => r.employeeId === employeeId && r.date === date)
        if (idx === -1) {
          return [...prev, { id: `RST-${employeeId}-${date}`, employeeId, date, shiftTemplateId }]
        }
        const next = [...prev]
        next[idx] = { ...next[idx], shiftTemplateId }
        return next
      })
      logSecurityEvent('Roster Updated', `${employeeId} on ${date} → ${shiftTemplateId}.`)
    },
    [logSecurityEvent]
  )

  const requestShiftSwap = useCallback(
    (swap: Omit<ShiftSwapRequest, 'id' | 'status' | 'createdAt'>) => {
      const created: ShiftSwapRequest = {
        ...swap,
        id: `SWP-${102 + shiftSwaps.length}`,
        status: 'Pending Manager',
        createdAt: new Date().toISOString().slice(0, 10),
      }
      setShiftSwaps((prev) => [created, ...prev])
      logSecurityEvent('Shift Swap Requested', `${created.id} for ${swap.date}.`)
    },
    [shiftSwaps.length, logSecurityEvent]
  )

  const updateShiftSwapStatus = useCallback(
    (id: string, status: ShiftSwapRequest['status']) => {
      const target = shiftSwaps.find((s) => s.id === id)
      setShiftSwaps((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)))
      if (target && status === 'Approved') {
        setRoster((prev) =>
          prev.map((r) => {
            if (r.date !== target.date) return r
            if (r.employeeId === target.requesterEmployeeId) {
              return { ...r, shiftTemplateId: target.peerShiftId }
            }
            if (r.employeeId === target.peerEmployeeId) {
              return { ...r, shiftTemplateId: target.requesterShiftId }
            }
            return r
          })
        )
      }
      logSecurityEvent('Shift Swap Updated', `${id} marked ${status}.`)
    },
    [shiftSwaps, logSecurityEvent]
  )

  const startBreak = useCallback(
    (employeeId: string, breakType: BreakType = 'Short Break') => {
      const now = new Date()
      const emp = employees.find((e) => e.id === employeeId) ?? currentUser
      const startTime = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      setBreakLogs((prev) => {
        if (prev.some((b) => b.employeeId === employeeId && !b.endTime)) return prev
        const entry: BreakLogEntry = {
          id: `BRK-${Date.now()}`,
          employeeId,
          employeeName: emp.name,
          department: emp.department,
          date: now.toISOString().slice(0, 10),
          startTime,
          startIso: now.toISOString(),
          breakType,
        }
        return [entry, ...prev]
      })
      logSecurityEvent('Break Started', `${emp.name} started ${breakType} at ${startTime}.`)
    },
    [employees, currentUser, logSecurityEvent]
  )

  const endBreak = useCallback(
    (employeeId: string) => {
      const now = new Date()
      const endTime = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      setBreakLogs((prev) =>
        prev.map((b) => {
          if (b.employeeId !== employeeId || b.endTime) return b
          const mins = Math.max(
            1,
            Math.round((now.getTime() - new Date(b.startIso).getTime()) / 60000)
          )
          return {
            ...b,
            endTime,
            endIso: now.toISOString(),
            durationMinutes: mins,
          }
        })
      )
      logSecurityEvent('Break Ended', `Employee ${employeeId} ended break at ${endTime}.`)
    },
    [logSecurityEvent]
  )

  const upsertWeeklyTimesheet = useCallback(
    (ts: WeeklyTimesheet) => {
      setWeeklyTimesheets((prev) => {
        const idx = prev.findIndex((t) => t.id === ts.id)
        if (idx === -1) return [ts, ...prev]
        const next = [...prev]
        next[idx] = ts
        return next
      })
      logSecurityEvent('Timesheet Saved', `${ts.id} (${ts.status}).`)
    },
    [logSecurityEvent]
  )

  const updateTimesheetStatus = useCallback(
    (id: string, status: WeeklyTimesheet['status'], note?: string) => {
      setWeeklyTimesheets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status, note: note ?? t.note } : t))
      )
      logSecurityEvent('Timesheet Reviewed', `${id} marked ${status}.`)
    },
    [logSecurityEvent]
  )

  const upsertProject = useCallback((project: ProjectItem) => {
    setProjects((prev) => [project, ...prev.filter((p) => p.id !== project.id)])
  }, [])

  const updateOnboardingTaskStatus = useCallback(
    (id: string, status: OnboardingTask['status']) => {
      setOnboardingTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)))
      logSecurityEvent('Onboarding Task Updated', `${id} marked ${status}.`)
    },
    [logSecurityEvent]
  )

  const updateBgvStatus = useCallback(
    (id: string, status: BgvCheckItem['status'], vendorNote?: string) => {
      const today = new Date().toISOString().slice(0, 10)
      setBgvChecks((prev) =>
        prev.map((b) =>
          b.id === id ? { ...b, status, vendorNote: vendorNote ?? b.vendorNote, updatedAt: today } : b
        )
      )
      logSecurityEvent('BGV Check Updated', `${id} marked ${status}.`)
    },
    [logSecurityEvent]
  )

  const submitPreboardingDoc = useCallback(
    (journeyId: string, docLabel: string) => {
      setOnboardingJourneys((prev) =>
        prev.map((j) =>
          j.id === journeyId && !j.docsSubmitted.includes(docLabel)
            ? { ...j, docsSubmitted: [...j.docsSubmitted, docLabel] }
            : j
        )
      )
      logSecurityEvent('Pre-Boarding Doc Stub Added', `${journeyId}: ${docLabel}.`)
    },
    [logSecurityEvent]
  )

  const createHelpdeskTicket = useCallback(
    (input: Omit<HelpdeskTicket, 'id' | 'createdAt' | 'comments' | 'status'>): HelpdeskTicket => {
      const nextNum = 101 + helpdeskTickets.length + Math.floor(Math.random() * 5)
      const ticket: HelpdeskTicket = {
        ...input,
        id: `HD-2026-${nextNum}`,
        status: 'Open',
        createdAt: new Date().toISOString(),
        comments: [],
      }
      setHelpdeskTickets((prev) => [ticket, ...prev])
      logSecurityEvent('Helpdesk Ticket Created', `${ticket.id} (${ticket.category} · ${ticket.priority}).`)
      return ticket
    },
    [helpdeskTickets.length, logSecurityEvent]
  )

  const updateHelpdeskTicket = useCallback(
    (id: string, patch: Partial<HelpdeskTicket>, auditNote?: string) => {
      setHelpdeskTickets((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t
          const next: HelpdeskTicket = { ...t, ...patch }
          if ((patch.status === 'Resolved' || patch.status === 'Closed') && !next.resolvedAt) {
            next.resolvedAt = new Date().toISOString()
          }
          if (patch.status === 'In Progress' && !next.firstResponseAt) {
            next.firstResponseAt = new Date().toISOString()
          }
          return next
        })
      )
      if (auditNote) {
        logSecurityEvent('Helpdesk Ticket Updated', `${id}: ${auditNote}`)
      } else if (patch.status) {
        logSecurityEvent('Helpdesk Status Changed', `${id} → ${patch.status}`)
      } else if (patch.assignedToName) {
        logSecurityEvent('Helpdesk Ticket Assigned', `${id} → ${patch.assignedToName}`)
      } else if (patch.escalated) {
        logSecurityEvent('Helpdesk Ticket Escalated', `${id} escalated.`)
      }
    },
    [logSecurityEvent]
  )

  const addHelpdeskComment = useCallback(
    (ticketId: string, body: string, isInternalNote: boolean) => {
      const nowIso = new Date().toISOString()
      setHelpdeskTickets((prev) =>
        prev.map((t) => {
          if (t.id !== ticketId) return t
          const comment = {
            id: `C-${ticketId}-${Date.now()}`,
            authorName: currentUser?.name ?? ROLE_META[role].label,
            authorRole: role,
            body,
            isInternalNote,
            timestamp: nowIso,
          }
          return {
            ...t,
            firstResponseAt:
              !isInternalNote && !t.firstResponseAt && t.requesterId !== currentUser?.id
                ? nowIso
                : t.firstResponseAt,
            comments: [...t.comments, comment],
          }
        })
      )
      logSecurityEvent(
        isInternalNote ? 'Helpdesk Internal Note Added' : 'Helpdesk Reply Added',
        `${ticketId} by ${ROLE_META[role].label}.`
      )
    },
    [currentUser, role, logSecurityEvent]
  )

  const submitHelpdeskCsat = useCallback(
    (ticketId: string, rating: number, feedback: string) => {
      setHelpdeskTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, csatRating: rating, csatFeedback: feedback, status: 'Closed' } : t
        )
      )
      logSecurityEvent('Helpdesk CSAT Submitted', `${ticketId} rated ${rating}/5.`)
    },
    [logSecurityEvent]
  )

  const voteKbArticle = useCallback((articleId: string, helpful: boolean) => {
    setHelpdeskKbArticles((prev) =>
      prev.map((a) =>
        a.id === articleId
          ? {
              ...a,
              helpfulYes: helpful ? a.helpfulYes + 1 : a.helpfulYes,
              helpfulNo: !helpful ? a.helpfulNo + 1 : a.helpfulNo,
            }
          : a
      )
    )
  }, [])

  const addKbArticle = useCallback(
    (article: Omit<HelpdeskKbArticle, 'id' | 'helpfulYes' | 'helpfulNo' | 'updatedAt'>) => {
      const id = `KB-${101 + helpdeskKbArticles.length}`
      const next: HelpdeskKbArticle = {
        ...article,
        id,
        helpfulYes: 0,
        helpfulNo: 0,
        updatedAt: new Date().toISOString().slice(0, 10),
      }
      setHelpdeskKbArticles((prev) => [next, ...prev])
      logSecurityEvent('Helpdesk KB Article Added', `${id}: ${article.title}`)
    },
    [helpdeskKbArticles.length, logSecurityEvent]
  )

  const updateSlaPolicy = useCallback(
    (
      priority: HelpdeskSlaPolicy['priority'],
      firstResponseBusinessHours: number,
      resolutionBusinessHours: number
    ) => {
      setHelpdeskSlaPolicies((prev) =>
        prev.map((p) =>
          p.priority === priority
            ? { ...p, firstResponseBusinessHours, resolutionBusinessHours }
            : p
        )
      )
      logSecurityEvent(
        'Helpdesk SLA Policy Updated',
        `${priority}: FR ${firstResponseBusinessHours}h / Res ${resolutionBusinessHours}h.`
      )
    },
    [logSecurityEvent]
  )

  const createTravelTrip = useCallback(
    (
      input: Omit<
        TravelTripRequest,
        'id' | 'createdAt' | 'status' | 'advanceIssuedINR' | 'expenseLines'
      >
    ): TravelTripRequest => {
      const legsTotal = input.legs.reduce((s, l) => s + l.estimatedCostINR, 0)
      const status: TravelTripRequest['status'] =
        legsTotal > travelPolicy.executiveThresholdINR ? 'Pending Executive' : 'Pending Manager'
      const trip: TravelTripRequest = {
        ...input,
        id: `TRV-2026-${203 + travelTrips.length}`,
        status,
        advanceIssuedINR: 0,
        expenseLines: [],
        createdAt: new Date().toISOString().slice(0, 10),
      }
      setTravelTrips((prev) => [trip, ...prev])
      logSecurityEvent('Travel Trip Requested', `${trip.id}: ${trip.title} (${trip.status}).`)
      return trip
    },
    [travelPolicy.executiveThresholdINR, travelTrips.length, logSecurityEvent]
  )

  const addTravelExpenseLine = useCallback(
    (tripId: string, line: Omit<TravelExpenseLine, 'id'>) => {
      setTravelTrips((prev) =>
        prev.map((t) =>
          t.id === tripId
            ? {
                ...t,
                expenseLines: [
                  ...t.expenseLines,
                  { ...line, id: `EX-${Date.now()}` },
                ],
              }
            : t
        )
      )
      logSecurityEvent('Travel Expense Added', `${tripId}: ${line.category} ₹${line.amountINR}.`)
    },
    [logSecurityEvent]
  )

  const updateTravelTripStatus = useCallback(
    (tripId: string, status: TravelTripRequest['status'], reviewNote?: string) => {
      setTravelTrips((prev) =>
        prev.map((t) =>
          t.id === tripId ? { ...t, status, reviewNote: reviewNote ?? t.reviewNote } : t
        )
      )
      logSecurityEvent('Travel Trip Decision', `${tripId} → ${status}.`)
    },
    [logSecurityEvent]
  )

  const disburseTravelAdvance = useCallback(
    (tripId: string, amountINR: number, utrRef: string) => {
      setTravelTrips((prev) =>
        prev.map((t) =>
          t.id === tripId
            ? {
                ...t,
                advanceIssuedINR: amountINR,
                advanceUtr: utrRef,
                advanceDisbursedAt: new Date().toISOString().slice(0, 10),
              }
            : t
        )
      )
      logSecurityEvent('Travel Advance Disbursed', `${tripId}: ₹${amountINR} (${utrRef}).`)
    },
    [logSecurityEvent]
  )

  const settleTravelTrip = useCallback(
    (tripId: string) => {
      setTravelTrips((prev) =>
        prev.map((t) => (t.id === tripId ? { ...t, status: 'Settled' } : t))
      )
      logSecurityEvent('Travel Trip Settled', `${tripId} closed and settled.`)
    },
    [logSecurityEvent]
  )

  const pushTripBalanceToPayroll = useCallback(
    (tripId: string, amountINR: number) => {
      const trip = travelTrips.find((t) => t.id === tripId)
      if (!trip) return
      submitReimbursement({
        employeeId: trip.employeeId,
        category: 'Travel',
        expenseDate: new Date().toISOString().slice(0, 10),
        amountINR,
        description: `Travel settlement balance for ${trip.id} (${trip.title})`,
        receiptFileName: `${trip.id}-settlement.pdf`,
      })
      setTravelTrips((prev) =>
        prev.map((t) => (t.id === tripId ? { ...t, pushedToPayroll: true } : t))
      )
      logSecurityEvent('Travel Balance Pushed to Payroll', `${tripId}: ₹${amountINR} → #12 Reimbursements.`)
    },
    [travelTrips, submitReimbursement, logSecurityEvent]
  )

  const updateTravelPolicy = useCallback(
    (patch: Partial<TravelPolicyConfig>) => {
      setTravelPolicy((prev) => ({ ...prev, ...patch }))
      logSecurityEvent('Travel Policy Updated', 'Per-diem / hotel / mileage caps updated.')
    },
    [logSecurityEvent]
  )

  const createSpaceBooking = useCallback(
    (input: Omit<SpaceBooking, 'id' | 'status' | 'createdAt'>): SpaceBooking => {
      const booking: SpaceBooking = {
        ...input,
        id: `BK-2026-${306 + spaceBookings.length}`,
        status: 'Confirmed',
        createdAt: new Date().toISOString().slice(0, 10),
      }
      setSpaceBookings((prev) => [booking, ...prev])
      logSecurityEvent('Workspace Booked', `${booking.id}: ${booking.resourceName} (${booking.date} ${booking.startTime}–${booking.endTime}).`)
      return booking
    },
    [spaceBookings.length, logSecurityEvent]
  )

  const checkInSpaceBooking = useCallback(
    (id: string) => {
      setSpaceBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, checkedIn: true, status: 'Checked In' } : b))
      )
      logSecurityEvent('Workspace Check-In', `${id} checked in.`)
    },
    [logSecurityEvent]
  )

  const cancelSpaceBooking = useCallback(
    (id: string) => {
      setSpaceBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: 'Cancelled' } : b))
      )
      logSecurityEvent('Workspace Booking Cancelled', `${id} cancelled.`)
    },
    [logSecurityEvent]
  )

  const toggleResourceMaintenance = useCallback(
    (resourceId: string) => {
      setWorkplaceResources((prev) =>
        prev.map((r) => (r.id === resourceId ? { ...r, maintenance: !r.maintenance } : r))
      )
      logSecurityEvent('Workspace Maintenance Toggled', `${resourceId} maintenance state updated.`)
    },
    [logSecurityEvent]
  )

  const addWorkplaceResource = useCallback(
    (resource: Omit<WorkplaceResource, 'id'>) => {
      const prefix = resource.branch === 'Jaipur HQ' ? 'JAI' : 'BLR'
      const code = resource.type === 'Conference Room' ? 'RM' : resource.type === 'Hot Desk' ? 'DSK' : 'PK'
      const next: WorkplaceResource = {
        ...resource,
        id: `${prefix}-${code}-${Date.now().toString().slice(-3)}`,
      }
      setWorkplaceResources((prev) => [...prev, next])
      logSecurityEvent('Workspace Resource Added', `${next.id}: ${next.name}.`)
    },
    [logSecurityEvent]
  )

  const enrollLmsCourse = useCallback(
    (courseId: string) => {
      const empId = currentUser?.id ?? 'EMP-SELF'
      setLmsEnrollments((prev) => {
        if (prev.some((e) => e.courseId === courseId && e.employeeId === empId)) return prev
        return [
          { courseId, employeeId: empId, completedCheckpoints: [], enrolledAt: new Date().toISOString().slice(0, 10) },
          ...prev,
        ]
      })
      logSecurityEvent('LMS Course Enrolled', `${empId} enrolled in ${courseId}.`)
    },
    [currentUser, logSecurityEvent]
  )

  const toggleCourseCheckpoint = useCallback(
    (courseId: string, checkpointIndex: number) => {
      const empId = currentUser?.id ?? 'EMP-SELF'
      setLmsEnrollments((prev) =>
        prev.map((e) => {
          if (e.courseId !== courseId || e.employeeId !== empId) return e
          const exists = e.completedCheckpoints.includes(checkpointIndex)
          return {
            ...e,
            completedCheckpoints: exists
              ? e.completedCheckpoints.filter((i) => i !== checkpointIndex)
              : [...e.completedCheckpoints, checkpointIndex],
          }
        })
      )
    },
    [currentUser]
  )

  const updateEmployeeSkill = useCallback(
    (skillId: string, level: 1 | 2 | 3 | 4) => {
      const empId = currentUser?.id ?? 'EMP-SELF'
      const empName = currentUser?.name ?? 'Current User'
      const today = new Date().toISOString().slice(0, 10)
      setSkillRatings((prev) => {
        const exists = prev.some((r) => r.employeeId === empId && r.skillId === skillId)
        if (exists) {
          return prev.map((r) =>
            r.employeeId === empId && r.skillId === skillId
              ? { ...r, level, verified: false, updatedAt: today }
              : r
          )
        }
        return [
          ...prev,
          { employeeId: empId, employeeName: empName, skillId, level, verified: false, updatedAt: today },
        ]
      })
      logSecurityEvent('Skill Self-Assessed', `${empId} updated ${skillId} to L${level}.`)
    },
    [currentUser, logSecurityEvent]
  )

  const verifyEmployeeSkill = useCallback(
    (employeeId: string, skillId: string) => {
      setSkillRatings((prev) =>
        prev.map((r) =>
          r.employeeId === employeeId && r.skillId === skillId ? { ...r, verified: true } : r
        )
      )
      logSecurityEvent('Skill Verified', `${employeeId} · ${skillId} verified.`)
    },
    [logSecurityEvent]
  )

  const addCertification = useCallback(
    (cert: Omit<EmployeeCertification, 'id' | 'verified'>) => {
      const next: EmployeeCertification = {
        ...cert,
        id: `CERT-${Date.now().toString().slice(-4)}`,
        verified: false,
      }
      setCertifications((prev) => [next, ...prev])
      logSecurityEvent('Certification Logged', `${next.name} (${next.employeeName}).`)
    },
    [logSecurityEvent]
  )

  const verifyCertification = useCallback(
    (certId: string) => {
      setCertifications((prev) =>
        prev.map((c) => (c.id === certId ? { ...c, verified: true } : c))
      )
      logSecurityEvent('Certification Verified', `${certId} verified by HR.`)
    },
    [logSecurityEvent]
  )

  const submitStipendRequest = useCallback(
    (courseTitle: string, provider: string, amountINR: number) => {
      const next: LearningStipendRequest = {
        id: `LSR-${203 + stipendRequests.length}`,
        employeeId: currentUser?.id ?? 'EMP-SELF',
        employeeName: currentUser?.name ?? 'Current User',
        courseTitle,
        provider,
        amountINR,
        status: 'Pending Manager',
        requestedAt: new Date().toISOString().slice(0, 10),
      }
      setStipendRequests((prev) => [next, ...prev])
      logSecurityEvent('Learning Stipend Requested', `${next.id}: ₹${amountINR}.`)
    },
    [currentUser, stipendRequests.length, logSecurityEvent]
  )

  const updateStipendStatus = useCallback(
    (id: string, status: LearningStipendRequest['status']) => {
      setStipendRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      )
      logSecurityEvent('Learning Stipend Decision', `${id} → ${status}.`)
    },
    [logSecurityEvent]
  )

  const addFieldClient = useCallback(
    (client: Omit<FieldClient, 'id'>): FieldClient => {
      const next: FieldClient = {
        ...client,
        id: `CL-${107 + fieldClients.length}`,
      }
      setFieldClients((prev) => [next, ...prev])
      logSecurityEvent('Field Client Added', `${next.id}: ${next.company}.`)
      return next
    },
    [fieldClients.length, logSecurityEvent]
  )

  const checkInFieldVisit = useCallback(
    (input: {
      clientId: string
      clientName: string
      areaCity: string
      lat?: number
      lng?: number
      accuracyM?: number
      locationLabel?: string
      simulated?: boolean
      photoSkipped?: boolean
    }): FieldVisit => {
      const now = new Date()
      const hhmm = now.toTimeString().slice(0, 5)
      const visit: FieldVisit = {
        id: `FV-${506 + fieldVisits.length}`,
        clientId: input.clientId,
        clientName: input.clientName,
        areaCity: input.areaCity,
        repId: currentUser?.id ?? 'HQ-1008',
        repName: currentUser?.name ?? 'Current Rep',
        date: '2026-12-31',
        status: 'Checked In',
        checkInTime: hhmm,
        lat: input.lat,
        lng: input.lng,
        accuracyM: input.accuracyM,
        locationLabel: input.locationLabel,
        simulated: input.simulated,
        photoSkipped: input.photoSkipped,
      }
      setFieldVisits((prev) => [visit, ...prev])
      logSecurityEvent(
        'Field Visit Check-In',
        `${visit.id} at ${visit.clientName} (${input.simulated ? 'Simulated' : 'Explicit GPS'}).`
      )
      return visit
    },
    [currentUser, fieldVisits.length, logSecurityEvent]
  )

  const checkOutFieldVisit = useCallback(
    (
      visitId: string,
      outcome: VisitOutcome,
      notes: string,
      nextFollowUpDate?: string
    ) => {
      const hhmm = new Date().toTimeString().slice(0, 5)
      setFieldVisits((prev) =>
        prev.map((v) =>
          v.id === visitId
            ? {
                ...v,
                status: 'Completed',
                checkOutTime: hhmm,
                outcome,
                notes,
                nextFollowUpDate: nextFollowUpDate || undefined,
              }
            : v
        )
      )
      logSecurityEvent('Field Visit Check-Out', `${visitId} completed (${outcome}).`)
    },
    [logSecurityEvent]
  )

  const pushFieldMileageToPayroll = useCallback(
    (repName: string, date: string, km: number, ratePerKm: number, visitIds: string[]) => {
      const amountINR = Math.round(km * ratePerKm)
      submitReimbursement({
        employeeId: currentUser?.id ?? 'HQ-1008',
        category: 'Fuel / Conveyance',
        expenseDate: date,
        amountINR,
        description: `Field visit conveyance (${repName}, ${km} km × ₹${ratePerKm}/km) · Stops: ${visitIds.join(', ')}`,
        receiptFileName: `field-odometer-${date}.png`,
      })
      setFieldVisits((prev) =>
        prev.map((v) => (visitIds.includes(v.id) ? { ...v, claimPushed: true } : v))
      )
      logSecurityEvent('Field Conveyance Claim Pushed', `${date}: ${km}km (₹${amountINR}) → Payroll #12.`)
    },
    [currentUser, submitReimbursement, logSecurityEvent]
  )

  const toggleMealOptIn = useCallback(
    (menuItemId: string, dietaryPref: DietaryTag, guestMeal: boolean, allergyNote?: string) => {
      const empId = currentUser?.id ?? 'EMP-SELF'
      const empName = currentUser?.name ?? 'Current User'
      setMealOptIns((prev) => {
        const existing = prev.find((m) => m.menuItemId === menuItemId && m.employeeId === empId)
        if (existing) {
          return prev.map((m) =>
            m.id === existing.id
              ? {
                  ...m,
                  dietaryPref,
                  guestMeal,
                  allergyNote,
                  status: m.status === 'Opted Out' ? 'Active' : 'Opted Out',
                }
              : m
          )
        }
        return [
          {
            id: `MT-${904 + prev.length}`,
            menuItemId,
            employeeId: empId,
            employeeName: empName,
            date: '2026-12-31',
            dietaryPref,
            guestMeal,
            status: 'Active',
            allergyNote,
          },
          ...prev,
        ]
      })
      logSecurityEvent('Meal Opt-In Updated', `${empId} updated meal ${menuItemId} (${dietaryPref}).`)
    },
    [currentUser, logSecurityEvent]
  )

  const redeemMealPass = useCallback(
    (id: string) => {
      setMealOptIns((prev) => prev.map((m) => (m.id === id ? { ...m, status: 'Redeemed' } : m)))
      logSecurityEvent('Meal Pass Redeemed', `${id} marked served.`)
    },
    [logSecurityEvent]
  )

  const upsertEventRsvp = useCallback(
    (
      eventId: string,
      response: EventRsvp['response'],
      mealChoice: DietaryTag,
      plusOne: boolean
    ) => {
      const empId = currentUser?.id ?? 'EMP-SELF'
      const empName = currentUser?.name ?? 'Current User'
      setEventRsvps((prev) => {
        const rest = prev.filter((r) => !(r.eventId === eventId && r.employeeId === empId))
        return [{ eventId, employeeId: empId, employeeName: empName, response, mealChoice, plusOne }, ...rest]
      })
      logSecurityEvent('Event RSVP Updated', `${eventId}: ${empName} → ${response}.`)
    },
    [currentUser, logSecurityEvent]
  )

  const updateCanteenConfig = useCallback(
    (patch: Partial<CanteenBillingConfig>) => {
      setCanteenConfig((prev) => ({ ...prev, ...patch }))
      logSecurityEvent('Canteen Config Updated', 'Meal rate / subsidy / cutoff updated.')
    },
    [logSecurityEvent]
  )

  const setAppearanceMode = useCallback((mode: AppearanceMode) => {
    setAppearanceModeState(mode)
    saveAppearance(mode)
  }, [])

  const updateBrandConfig = useCallback(
    (patch: Partial<BrandConfig>) => {
      setBrandConfig((prev) => {
        const next = { ...prev, ...patch }
        saveBrand(next)
        return next
      })
      logSecurityEvent('Brand Config Updated', 'Appearance / white-label theme updated.')
    },
    [logSecurityEvent]
  )

  const resetBrandConfig = useCallback(() => {
    setBrandConfig(DEFAULT_BRAND_PRESETS.ofc360)
    setAppearanceModeState('light')
    saveBrand(DEFAULT_BRAND_PRESETS.ofc360)
    saveAppearance('light')
    logSecurityEvent('Brand Config Reset', 'Restored default Ofc360 light theme.')
  }, [logSecurityEvent])

  const value = useMemo<HarchiqContextValue>(
    () => ({
      role,
      setRole: handleSetRole,
      currentUser,
      employees,
      leaveRequests,
      payrollInputs,
      accessRequests,
      geofences,
      faceEnrollments,
      attendancePunches,
      userConsents,
      privacyRequests,
      securityEvents,
      assets,
      assetHistory,
      assetRequests,
      maintenanceTickets,
      softwareLicenses,
      announcements,
      announcementReceipts,
      announcementReactions,
      announcementComments,
      monthlySnapshots,
      jobRequisitions,
      candidates,
      savedReports,
      analyticsHistory,
      salaryStructures,
      statutoryRules,
      employeeBankInfo,
      payrollRuns,
      reimbursements,
      salaryRevisions,
      finalSettlements,
      taxDeclarations,
      addEmployee,
      updateLeaveStatus,
      applyLeave,
      updatePayrollStatus,
      updateAccessRequest,
      toggleCheckIn,
      enrollFace,
      resetFaceEnrollment,
      recordAttendancePunch,
      updatePunchApproval,
      updateGeofence,
      updateUserConsent,
      submitPrivacyRequest,
      updatePrivacyRequestStatus,
      logSecurityEvent,
      addAsset,
      updateAsset,
      assignAsset,
      acknowledgeAsset,
      returnAsset,
      changeAssetTerminalStatus,
      markAssetVerified,
      createAssetRequest,
      updateAssetRequestStatus,
      createMaintenanceTicket,
      updateMaintenanceStatus,
      addSoftwareLicense,
      addLicenseSeats,
      toggleLicenseSeat,
      upsertAnnouncement,
      togglePinAnnouncement,
      archiveAnnouncement,
      publishAnnouncementNow,
      duplicateAnnouncement,
      markAnnouncementRead,
      acknowledgeAnnouncement,
      toggleAnnouncementReaction,
      addAnnouncementComment,
      togglePinCommentAnswer,
      sendAnnouncementReminders,
      saveCustomReport,
      deleteSavedReport,
      togglePinSavedReport,
      addAnalyticsHistoryItem,
      addPayrollInput,
      createPayrollRun,
      updatePayrollRunStatus,
      publishPayrollRunPayslips,
      updateEmployeeBankInfo,
      submitReimbursement,
      updateReimbursementStatus,
      proposeSalaryRevision,
      updateSalaryRevisionStatus,
      updateFinalSettlement,
      updateStatutoryRules,
      updateSalaryStructure,
      upsertTaxDeclaration,
      letterheadConfig,
      documentTemplates,
      issuedDocuments,
      idCards,
      documentRequests,
      updateLetterheadConfig,
      saveDocumentTemplate,
      deleteDocumentTemplate,
      resetDocumentTemplate,
      saveIssuedDocument,
      updateIssuedDocumentStatus,
      upsertIdCard,
      issueOrReissueIdCard,
      revokeIdCard,
      createDocumentRequest,
      updateDocumentRequestStatus,
      getNextDocSequence,
      interviews,
      scorecards,
      offers,
      candidateNotes,
      recruitmentSettings,
      upsertJobRequisition,
      updateRequisitionStatus,
      addCandidate,
      moveCandidateStage,
      markCandidateConverted,
      scheduleInterview,
      updateInterviewStatus,
      submitScorecard,
      upsertOffer,
      updateOfferStatus,
      addCandidateNote,
      updateRecruitmentSettings,
      purgeExpiredRejectedCandidates,
      performanceCycles,
      objectives,
      keyResults,
      performanceReviews,
      feedbackRequests,
      feedbackResponses,
      kudosPosts,
      oneOnOnes,
      improvementPlans,
      createPerformanceCycle,
      addObjectiveWithKr,
      checkInKeyResult,
      updatePerformanceReview,
      calibrateReviewRating,
      createFeedbackRequest,
      submitFeedbackResponse,
      postKudos,
      toggleKudosReaction,
      scheduleOneOnOne,
      updateOneOnOne,
      upsertImprovementPlan,
      enabledPlugins,
      togglePlugin,
      setPluginEnabled,
      greetingPrefs,
      updateGreetingPrefs,
      officeOccasions,
      upsertOfficeOccasion,
      orgBannerNote,
      updateOrgBannerNote,
      exitCases,
      clearanceTasks,
      exitInterviews,
      offboardingPolicy,
      upsertExitCase,
      updateClearanceTask,
      addClearanceTask,
      submitExitInterview,
      updateOffboardingPolicy,
      reassignDirectReports,
      completeExitAndArchive,
      isIcMember,
      setIsIcMember,
      cultureProfile,
      handbookChapters,
      governancePolicies,
      policyAcknowledgements,
      complianceTrainings,
      trainingCompletions,
      icConfig,
      poshCases,
      grievanceTickets,
      coiRecords,
      pulseSurveys,
      complianceCalendar,
      acknowledgePolicy,
      upsertPolicy,
      recordTrainingCompletion,
      submitPoshCase,
      updatePoshCase,
      submitGrievance,
      updateGrievance,
      submitCoiRecord,
      submitPulseResponse,
      updateCalendarItem,
      leavePolicies,
      holidays,
      blackoutPeriods,
      compOffClaims,
      leaveLedger,
      updateLeavePolicy,
      addHoliday,
      submitCompOffClaim,
      updateCompOffStatus,
      runMonthlyLeaveAccrual,
      withdrawLeaveRequest,
      shiftTemplates,
      projects,
      roster,
      shiftSwaps,
      weeklyTimesheets,
      breakLogs,
      startBreak,
      endBreak,
      setRosterShift,
      requestShiftSwap,
      updateShiftSwapStatus,
      upsertWeeklyTimesheet,
      updateTimesheetStatus,
      upsertProject,
      onboardingJourneys,
      onboardingTasks,
      bgvChecks,
      onboardingTemplates,
      updateOnboardingTaskStatus,
      updateBgvStatus,
      submitPreboardingDoc,
      helpdeskTickets,
      helpdeskKbArticles,
      helpdeskSlaPolicies,
      helpdeskCannedReplies,
      createHelpdeskTicket,
      updateHelpdeskTicket,
      addHelpdeskComment,
      submitHelpdeskCsat,
      voteKbArticle,
      addKbArticle,
      updateSlaPolicy,
      travelTrips,
      travelPolicy,
      createTravelTrip,
      addTravelExpenseLine,
      updateTravelTripStatus,
      disburseTravelAdvance,
      settleTravelTrip,
      pushTripBalanceToPayroll,
      updateTravelPolicy,
      workplaceResources,
      spaceBookings,
      createSpaceBooking,
      checkInSpaceBooking,
      cancelSpaceBooking,
      toggleResourceMaintenance,
      addWorkplaceResource,
      lmsCourses,
      lmsPaths,
      lmsSkills,
      lmsEnrollments,
      skillRatings,
      certifications,
      stipendRequests,
      enrollLmsCourse,
      toggleCourseCheckpoint,
      updateEmployeeSkill,
      verifyEmployeeSkill,
      addCertification,
      verifyCertification,
      submitStipendRequest,
      updateStipendStatus,
      fieldClients,
      fieldVisits,
      addFieldClient,
      checkInFieldVisit,
      checkOutFieldVisit,
      pushFieldMileageToPayroll,
      canteenConfig,
      mealMenu,
      mealOptIns,
      officeEvents,
      eventRsvps,
      toggleMealOptIn,
      redeemMealPass,
      upsertEventRsvp,
      updateCanteenConfig,
      brandConfig,
      appearanceMode,
      setAppearanceMode,
      updateBrandConfig,
      resetBrandConfig,
      getEmployeeById,
    }),
    [
      role,
      handleSetRole,
      currentUser,
      employees,
      leaveRequests,
      payrollInputs,
      accessRequests,
      geofences,
      faceEnrollments,
      attendancePunches,
      userConsents,
      privacyRequests,
      securityEvents,
      assets,
      assetHistory,
      assetRequests,
      maintenanceTickets,
      softwareLicenses,
      announcements,
      announcementReceipts,
      announcementReactions,
      announcementComments,
      monthlySnapshots,
      jobRequisitions,
      candidates,
      savedReports,
      analyticsHistory,
      salaryStructures,
      statutoryRules,
      employeeBankInfo,
      payrollRuns,
      reimbursements,
      salaryRevisions,
      finalSettlements,
      taxDeclarations,
      letterheadConfig,
      documentTemplates,
      issuedDocuments,
      idCards,
      documentRequests,
      interviews,
      scorecards,
      offers,
      candidateNotes,
      recruitmentSettings,
      performanceCycles,
      objectives,
      keyResults,
      performanceReviews,
      feedbackRequests,
      feedbackResponses,
      kudosPosts,
      oneOnOnes,
      improvementPlans,
      enabledPlugins,
      greetingPrefs,
      officeOccasions,
      orgBannerNote,
      exitCases,
      clearanceTasks,
      exitInterviews,
      offboardingPolicy,
      isIcMember,
      cultureProfile,
      handbookChapters,
      governancePolicies,
      policyAcknowledgements,
      complianceTrainings,
      trainingCompletions,
      icConfig,
      poshCases,
      grievanceTickets,
      coiRecords,
      pulseSurveys,
      complianceCalendar,
      leavePolicies,
      holidays,
      blackoutPeriods,
      compOffClaims,
      leaveLedger,
      shiftTemplates,
      projects,
      roster,
      shiftSwaps,
      weeklyTimesheets,
      breakLogs,
      onboardingJourneys,
      onboardingTasks,
      bgvChecks,
      onboardingTemplates,
      helpdeskTickets,
      helpdeskKbArticles,
      helpdeskSlaPolicies,
      helpdeskCannedReplies,
      travelTrips,
      travelPolicy,
      addEmployee,
      updateLeaveStatus,
      applyLeave,
      updatePayrollStatus,
      updateAccessRequest,
      toggleCheckIn,
      enrollFace,
      resetFaceEnrollment,
      recordAttendancePunch,
      updatePunchApproval,
      updateGeofence,
      updateUserConsent,
      submitPrivacyRequest,
      updatePrivacyRequestStatus,
      logSecurityEvent,
      addAsset,
      updateAsset,
      assignAsset,
      acknowledgeAsset,
      returnAsset,
      changeAssetTerminalStatus,
      markAssetVerified,
      createAssetRequest,
      updateAssetRequestStatus,
      createMaintenanceTicket,
      updateMaintenanceStatus,
      addSoftwareLicense,
      addLicenseSeats,
      toggleLicenseSeat,
      upsertAnnouncement,
      togglePinAnnouncement,
      archiveAnnouncement,
      publishAnnouncementNow,
      duplicateAnnouncement,
      markAnnouncementRead,
      acknowledgeAnnouncement,
      toggleAnnouncementReaction,
      addAnnouncementComment,
      togglePinCommentAnswer,
      sendAnnouncementReminders,
      saveCustomReport,
      deleteSavedReport,
      togglePinSavedReport,
      addAnalyticsHistoryItem,
      addPayrollInput,
      createPayrollRun,
      updatePayrollRunStatus,
      publishPayrollRunPayslips,
      updateEmployeeBankInfo,
      submitReimbursement,
      updateReimbursementStatus,
      proposeSalaryRevision,
      updateSalaryRevisionStatus,
      updateFinalSettlement,
      updateStatutoryRules,
      updateSalaryStructure,
      upsertTaxDeclaration,
      updateLetterheadConfig,
      saveDocumentTemplate,
      deleteDocumentTemplate,
      resetDocumentTemplate,
      saveIssuedDocument,
      updateIssuedDocumentStatus,
      upsertIdCard,
      issueOrReissueIdCard,
      revokeIdCard,
      createDocumentRequest,
      updateDocumentRequestStatus,
      getNextDocSequence,
      upsertJobRequisition,
      updateRequisitionStatus,
      addCandidate,
      moveCandidateStage,
      markCandidateConverted,
      scheduleInterview,
      updateInterviewStatus,
      submitScorecard,
      upsertOffer,
      updateOfferStatus,
      addCandidateNote,
      updateRecruitmentSettings,
      purgeExpiredRejectedCandidates,
      createPerformanceCycle,
      addObjectiveWithKr,
      checkInKeyResult,
      updatePerformanceReview,
      calibrateReviewRating,
      createFeedbackRequest,
      submitFeedbackResponse,
      postKudos,
      toggleKudosReaction,
      scheduleOneOnOne,
      updateOneOnOne,
      upsertImprovementPlan,
      togglePlugin,
      setPluginEnabled,
      updateGreetingPrefs,
      upsertOfficeOccasion,
      updateOrgBannerNote,
      upsertExitCase,
      updateClearanceTask,
      addClearanceTask,
      submitExitInterview,
      updateOffboardingPolicy,
      reassignDirectReports,
      completeExitAndArchive,
      acknowledgePolicy,
      upsertPolicy,
      recordTrainingCompletion,
      submitPoshCase,
      updatePoshCase,
      submitGrievance,
      updateGrievance,
      submitCoiRecord,
      submitPulseResponse,
      updateCalendarItem,
      updateLeavePolicy,
      addHoliday,
      submitCompOffClaim,
      updateCompOffStatus,
      runMonthlyLeaveAccrual,
      withdrawLeaveRequest,
      startBreak,
      endBreak,
      setRosterShift,
      requestShiftSwap,
      updateShiftSwapStatus,
      upsertWeeklyTimesheet,
      updateTimesheetStatus,
      upsertProject,
      updateOnboardingTaskStatus,
      updateBgvStatus,
      submitPreboardingDoc,
      createHelpdeskTicket,
      updateHelpdeskTicket,
      addHelpdeskComment,
      submitHelpdeskCsat,
      voteKbArticle,
      addKbArticle,
      updateSlaPolicy,
      createTravelTrip,
      addTravelExpenseLine,
      updateTravelTripStatus,
      disburseTravelAdvance,
      settleTravelTrip,
      pushTripBalanceToPayroll,
      updateTravelPolicy,
      workplaceResources,
      spaceBookings,
      createSpaceBooking,
      checkInSpaceBooking,
      cancelSpaceBooking,
      toggleResourceMaintenance,
      addWorkplaceResource,
      lmsCourses,
      lmsPaths,
      lmsSkills,
      lmsEnrollments,
      skillRatings,
      certifications,
      stipendRequests,
      enrollLmsCourse,
      toggleCourseCheckpoint,
      updateEmployeeSkill,
      verifyEmployeeSkill,
      addCertification,
      verifyCertification,
      submitStipendRequest,
      updateStipendStatus,
      fieldClients,
      fieldVisits,
      addFieldClient,
      checkInFieldVisit,
      checkOutFieldVisit,
      pushFieldMileageToPayroll,
      canteenConfig,
      mealMenu,
      mealOptIns,
      officeEvents,
      eventRsvps,
      toggleMealOptIn,
      redeemMealPass,
      upsertEventRsvp,
      updateCanteenConfig,
      brandConfig,
      appearanceMode,
      setAppearanceMode,
      updateBrandConfig,
      resetBrandConfig,
      getEmployeeById,
    ]
  )

  return <HarchiqContext.Provider value={value}>{children}</HarchiqContext.Provider>
}

export function useHarchiq(): HarchiqContextValue {
  const ctx = useContext(HarchiqContext)
  if (!ctx) throw new Error('useHarchiq must be used inside HarchiqProvider')
  return ctx
}
