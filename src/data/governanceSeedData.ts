import type {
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
  PulseSurvey,
  TrainingCompletion,
} from '../types/hrms'

export const INITIAL_CULTURE_PROFILE: CultureProfile = {
  mission: '',
  vision: '',
  deiCommitment: '',
  wellnessNote: '',
  values: [],
}

export const INITIAL_HANDBOOK_CHAPTERS: HandbookChapter[] = []

export const INITIAL_GOVERNANCE_POLICIES: GovernancePolicy[] = []

export const INITIAL_POLICY_ACKS: PolicyAcknowledgement[] = []

export const INITIAL_TRAININGS: ComplianceTraining[] = []

export const INITIAL_TRAINING_COMPLETIONS: TrainingCompletion[] = []

export const INITIAL_IC_CONFIG: IcCommitteeConfig = {
  members: [],
  minEmployeesForIC: 10,
  filingWindowMonths: 3,
  inquiryDaysTarget: 90,
  actionDaysTarget: 60,
  districtOfficerName: '',
  annualReportDueLabel: '',
}

export const INITIAL_POSH_CASES: PoshCaseRecord[] = []

export const INITIAL_GRIEVANCE_TICKETS: GrievanceTicket[] = []

export const INITIAL_COI_RECORDS: ConflictOfInterestRecord[] = []

export const INITIAL_PULSE_SURVEYS: PulseSurvey[] = []

export const INITIAL_COMPLIANCE_CALENDAR: ComplianceCalendarItem[] = []
