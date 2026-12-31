import type {
  CompetencyTemplate,
  FeedbackRequest,
  FeedbackResponse,
  ImprovementPlan,
  KeyResult,
  KudosPost,
  Objective,
  OneOnOneMeeting,
  PerformanceCycle,
  PerformanceReview,
} from '../types/hrms'

export const RATING_ANCHORS: Record<number, string> = {
  1: 'Needs Significant Support',
  2: 'Developing',
  3: 'Consistently Meets',
  4: 'Exceeds Expectations',
  5: 'Role Model Impact',
}

export const COMPETENCY_TEMPLATES: CompetencyTemplate[] = []

export const INITIAL_PERFORMANCE_CYCLES: PerformanceCycle[] = []

export const INITIAL_OBJECTIVES: Objective[] = []

export const INITIAL_KEY_RESULTS: KeyResult[] = []

export const INITIAL_REVIEWS: PerformanceReview[] = []

export const INITIAL_FEEDBACK_REQUESTS: FeedbackRequest[] = []

export const INITIAL_FEEDBACK_RESPONSES: FeedbackResponse[] = []

export const INITIAL_KUDOS_POSTS: KudosPost[] = []

export const INITIAL_ONE_ON_ONES: OneOnOneMeeting[] = []

export const INITIAL_IMPROVEMENT_PLANS: ImprovementPlan[] = []
