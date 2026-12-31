import type {
  ClearanceTask,
  ExitCase,
  ExitInterviewResponse,
  OffboardingPolicyConfig,
} from '../types/hrms'

export const INITIAL_OFFBOARDING_POLICY: OffboardingPolicyConfig = {
  defaultNoticeDaysProbation: 30,
  defaultNoticeDaysConfirmed: 60,
  defaultNoticeDaysLeadership: 90,
  allowEarlyReleaseRequest: true,
  alumniOptInDefault: false,
  postExitDataAccessDays: 30,
  exitSurveyAnonymityThreshold: 3,
  defaultTaskTemplates: [],
}

export const INITIAL_EXIT_CASES: ExitCase[] = []

export const INITIAL_CLEARANCE_TASKS: ClearanceTask[] = []

export const INITIAL_EXIT_INTERVIEWS: ExitInterviewResponse[] = []
