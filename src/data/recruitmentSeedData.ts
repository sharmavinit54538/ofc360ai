import type {
  CandidateNote,
  InterviewRound,
  InterviewScorecard,
  JobRequisition,
  OfferRecord,
  RecruitmentSettings,
} from '../types/hrms'

export const INITIAL_RECRUITMENT_SETTINGS: RecruitmentSettings = {
  candidateRetentionDays: 180,
  requireScorecardBeforeOffer: true,
  autoArchiveRejected: false,
  careersBannerText: '',
  candidatePrivacyNotice:
    'We collect only your contact details, role preferences, and resume information strictly for recruitment evaluation.',
}

export const REQ_ENRICHMENTS: Record<string, Partial<JobRequisition>> = {}

export const INITIAL_INTERVIEW_ROUNDS: InterviewRound[] = []

export const INITIAL_INTERVIEW_SCORECARDS: InterviewScorecard[] = []

export const INITIAL_OFFER_RECORDS: OfferRecord[] = []

export const INITIAL_CANDIDATE_NOTES: CandidateNote[] = []
