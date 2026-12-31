import type {
  HelpdeskCannedReply,
  HelpdeskKbArticle,
  HelpdeskSlaPolicy,
  HelpdeskTicket,
} from '../types/hrms'

export const INITIAL_HELPDESK_SLA_POLICIES: HelpdeskSlaPolicy[] = [
  { priority: 'Urgent', firstResponseBusinessHours: 1, resolutionBusinessHours: 4 },
  { priority: 'High', firstResponseBusinessHours: 4, resolutionBusinessHours: 12 },
  { priority: 'Medium', firstResponseBusinessHours: 8, resolutionBusinessHours: 24 },
  { priority: 'Low', firstResponseBusinessHours: 16, resolutionBusinessHours: 48 },
]

export const INITIAL_HELPDESK_CANNED_REPLIES: HelpdeskCannedReply[] = []

export const INITIAL_HELPDESK_KB_ARTICLES: HelpdeskKbArticle[] = []

export const INITIAL_HELPDESK_TICKETS: HelpdeskTicket[] = []
