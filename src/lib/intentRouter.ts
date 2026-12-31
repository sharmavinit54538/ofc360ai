import type {
  AnalyticsTabId,
  AnnouncementTabId,
  AssetTabId,
  DocumentsSuiteTabId,
  DocumentType,
  Employee,
  GovernanceTabId,
  HelpdeskTabId,
  TravelTabId,
  WorkplaceBookingTabId,
  LmsTabId,
  FieldVisitsTabId,
  CanteenTabId,
  IntentType,
  LeaveSuiteTabId,
  OffboardingTabId,
  OnboardingTabId,
  ShiftTabId,
  PayrollSuiteTabId,
  PerformanceTabId,
  RecruitmentTabId,
  SmartAttendanceTab,
  TrustTabId,
  UserRole,
} from '../types/hrms'

export interface RouteResult {
  intent: IntentType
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
  openAddAssetModal?: boolean
  reply: string
  thought: string
  query?: string
  matchedEmployeeId?: string
  matchedEmployeeIds?: string[]
  followUps: string[]
  isAccessRestricted?: boolean
  restrictedFeature?: string
  restrictedRequiredRoles?: UserRole[]
}

const DASHBOARD_KEYS = [
  'dashboard',
  'deshbor',
  'deshboard',
  'dashbord',
  'dash',
  'overview',
  'home',
  'summary',
  'stats',
  'kpi',
  'report',
  'mera dashboard',
]

const ADD_EMP_KEYS = [
  'add emp',
  'add employee',
  'new employee',
  'naya emp',
  'naya employee',
  'create employee',
  'onboard',
  'onboarding',
  'join',
  'hire',
]

const ORG_KEYS = [
  'org tree',
  'orbital',
  'hierarchy',
  'org chart',
  'structure',
  'reporting',
  'team chart',
  'org',
  'tree',
  'department chart',
]

const PAYROLL_KEYS = [
  'payroll',
  'salary',
  'payslip',
  'bonus',
  'deduction',
  'arrears',
  'incentive',
  'approve payroll',
  'vetan',
  'tankhwa',
  'fnf',
  'final settlement',
  'leave encashment',
  'gratuity',
  'reimbursement',
  'expense claim',
  'salary revision',
  'increment',
  'appraisal',
  'hike',
  'tds',
  'epf',
  'esi',
  'professional tax',
  'form 16',
  'investment declaration',
  'salary structure',
  'ctc breakup',
  'utr',
  'neft',
  'bank payout',
  'pay',
  'ctc',
]

const SMART_PUNCH_KEYS = [
  'mark attendance',
  'check in',
  'check out',
  'punch in',
  'punch out',
  'face attendance',
  'selfie attendance',
  'attendance lagao',
  'hajri',
  'login attendance',
  'smart attendance',
  'register face',
  'enroll face',
  'setup face',
  'face setup',
  'update face',
]

const ATTENDANCE_LOG_KEYS = [
  'attendance report',
  'today attendance',
  'who is present',
  'late employees',
  'attendance logs',
  'attendance history',
]

const GEOFENCE_KEYS = [
  'geofence',
  'office location',
  'attendance settings',
  'set hq location',
]

const LEAVE_KEYS = [
  'attendance',
  'present',
  'absent',
  'leave',
  'chutti',
  'apply leave',
  'leave request',
  'approve leave',
  'pending leave',
  'check in',
  'checkin',
]

const DIRECTORY_KEYS = [
  'all employees',
  'directory',
  'employee list',
  'team list',
  'staff',
  'sab emp',
  'everyone',
]

const ASSET_MY_KEYS = ['my assets', 'my asset', 'mere assets', 'mera laptop', 'assigned devices', 'my devices']
const ASSET_LICENSE_KEYS = ['software license', 'software licenses', 'licenses', 'license', 'seats']
const ASSET_REPAIR_KEYS = ['report damage', 'repair', 'broken laptop', 'maintenance', 'damage']
const ASSET_REQUEST_KEYS = ['asset request', 'request laptop', 'need mouse', 'request asset', 'need laptop', 'need monitor']
const ASSET_ANALYTICS_KEYS = ['expiring warranty', 'warranty', 'asset clearance', 'asset audit', 'clearance']
const ASSET_ADD_KEYS = [
  'add asset',
  'add assets',
  'add asstest',
  'add asest',
  'add aset',
  'register asset',
  'new asset',
  'new asstest',
  'new laptop',
  'create asset',
]
const ASSET_ASSIGN_KEYS = ['assign asset', 'assign laptop', 'return asset', 'handover']
const ASSET_GENERAL_KEYS = [
  'assets',
  'asset',
  'asstest',
  'asest',
  'inventory',
  'hardware',
  'equipment',
  'saman',
  'device',
  'laptop',
  'monitor',
  'charger',
]

const IT_ACCESS_KEYS = [
  'sso',
  'access',
  'role',
  'permission',
  'security',
  'it admin',
]

const TRUST_PRIVACY_KEYS = [
  'privacy policy',
  'privacy',
  'face data',
  'location privacy',
  'camera privacy',
  'dpdp',
  'my privacy',
]

const TRUST_TERMS_KEYS = [
  'terms and conditions',
  'terms',
  't&c',
  'niyam',
  'legal',
  'grievance',
]

const TRUST_CONTROLS_KEYS = [
  'delete my data',
  'my data',
  'data controls',
  'withdraw consent',
  'export my data',
]

const TRUST_SECURITY_KEYS = [
  'trust center',
  'trust',
  'data safety',
  'suraksha',
  'safe hai kya',
  'encryption',
  'security',
]

const ANN_POST_KEYS = ['post announcement', 'create notice', 'send update', 'schedule notice', 'new announcement']
const ANN_TRACK_KEYS = ['who read', 'read receipts', 'read tracking', 'pending ack']
const ANN_UNREAD_KEYS = ['unread notices', 'unread notice', 'unread announcements']
const ANN_PINNED_KEYS = ['pinned notice', 'urgent notice']
const ANN_GENERAL_KEYS = [
  'announcements',
  'announcement',
  'anouncement',
  'noticeboard',
  'notice board',
  'notice',
  'broadcast',
  'circular',
  'memo',
  'company update',
  'suchna',
  'khabar',
  'naye updates',
  'policy update',
]

const ANALYTICS_PREDICTIVE_KEYS = [
  'predictive',
  'prediction',
  'forecast',
  'attrition risk',
  'who might leave',
  'payroll forecast',
  'budget forecast',
  'anomalies',
  'bhavishya',
  'ai insights',
]

const ANALYTICS_REPORTS_KEYS = [
  'report builder',
  'hr report',
  'custom report',
  'export report',
  'download csv',
  'saved reports',
  'build report',
  'schedule report',
]

const ANALYTICS_RECRUIT_KEYS = [
  'recruitment analytics',
  'hiring analytics',
  'hiring funnel',
  'time to hire',
  'offer acceptance',
  'source effectiveness',
  'open roles',
  'pipeline',
  'bharti report',
]

const ANALYTICS_ATTPAY_KEYS = [
  'attendance analytics',
  'attendance analysis',
  'attendance anayis',
  'attendance anaysis',
  'attendance analyis',
  'attendance report',
  'attendance graph',
  'attendance chart',
  'attendance stats',
  'attendance overview',
  'attendance trend',
  'present absent chart',
  'payroll analytics',
  'salary trends',
  'overtime report',
  'late trends',
  'geofence stats',
  'burn rate',
  'payroll cost',
  'absenteeism',
]

const ANALYTICS_GENERAL_KEYS = [
  'analytics center',
  'ai analytics',
  'analytics',
  'analitics',
  'insights',
  'trends',
  'metrics',
  'kpi center',
  'data analysis',
  'ask data',
]

const HELP_KEYS = ['help', 'kya kar sakte ho', 'commands', 'menu', 'what can you do']

const SEARCH_PREFIXES = [
  'search an employee',
  'search employee',
  'search',
  'find',
  'lookup',
  'who is',
  'details of',
  'details',
  'profile of',
  'profile',
  'dikhao',
  'emp',
]

function containsAny(text: string, keys: string[]): boolean {
  return keys.some((k) => text.includes(k))
}

function searchEmployees(query: string, employees: Employee[]): Employee[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return employees.filter((e) => {
    const haystack = [
      e.id,
      e.name,
      e.email,
      e.department,
      e.designation,
      e.location,
      e.workMode,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(q)
  })
}

function extractSearchQuery(rawLower: string): string {
  let cleaned = rawLower
  for (const prefix of SEARCH_PREFIXES) {
    if (cleaned.startsWith(prefix)) {
      cleaned = cleaned.slice(prefix.length).trim()
      break
    }
  }
  cleaned = cleaned
    .replace(/\bdikhao\b/g, '')
    .replace(/\bka\b/g, '')
    .replace(/\bki\b/g, '')
    .replace(/\bprofile\b/g, '')
    .replace(/\bdetails\b/g, '')
    .replace(/\bplease\b/g, '')
    .trim()
  return cleaned
}

export function getTimeGreeting(now: Date = new Date()): string {
  const hour = now.getHours()
  if (hour >= 5 && hour < 12) return 'Good morning'
  if (hour >= 12 && hour < 17) return 'Good afternoon'
  return 'Good evening'
}

const GREETING_PATTERN =
  /^(hi+|hii+|hello+|helo+|hey+|hy+|namaste|namaskar|pranam|salaam|gm|gn|good\s*morning|good\s*afternoon|good\s*evening|good\s*night|kaise\s*ho|kya\s*haal(\s*hai)?|how\s*are\s*you|what'?s\s*up|sup|yo)(\s+(harchiq|ofc360|bhai|yaar|bro|sir|ma'?am|team))?[\s!.?]*$/i

export function routePrompt(
  rawPrompt: string,
  role: UserRole,
  employees: Employee[]
): RouteResult {
  const trimmed = rawPrompt.trim()
  const lower = trimmed.toLowerCase()

  // 0. Greetings (English & Hinglish, accurate time-of-day)
  if (GREETING_PATTERN.test(lower)) {
    const greeting = getTimeGreeting()
    const isHinglish = /\b(namaste|namaskar|pranam|salaam|kaise|kya\s*haal|bhai|yaar)\b/i.test(lower)
    return {
      intent: 'help',
      reply: isHinglish
        ? `${greeting}! Main badhiya hoon — bataiye aaj Ofc360 me kya help chahiye?`
        : `${greeting}! How can I help you in Ofc360 today?`,
      thought: `Thought for 0.3s · Matched greeting · Time-aware response (${greeting})`,
      followUps: ['Show my dashboard', 'Mark attendance', 'Announcements', 'Analytics'],
    }
  }

  // 1.1. Analytics & AI Insights Suite (smart sub-routing + RBAC)
  if (containsAny(lower, ANALYTICS_PREDICTIVE_KEYS)) {
    if (role === 'employee') {
      return {
        intent: 'analytics',
        reply: 'Organization predictive insights are restricted to authorized roles.',
        thought: 'Thought for 0.6s · Matched predictive-insights · Denied for employee',
        isAccessRestricted: true,
        restrictedFeature: 'AI Predictive Insights',
        restrictedRequiredRoles: ['hr-admin', 'executive', 'manager', 'it-admin'],
        followUps: ['Show my dashboard', 'My assets'],
      }
    }
    return {
      intent: 'analytics',
      analyticsTab: 'predictive',
      reply: 'Opening explainable AI Predictive Insights & heuristic forecasts.',
      thought: `Thought for 0.6s · Matched predictive-insights · Scoped for ${role}`,
      followUps: ['Attendance analytics', 'Hiring funnel', 'Report builder'],
    }
  }

  if (containsAny(lower, ANALYTICS_REPORTS_KEYS)) {
    if (role === 'employee') {
      return {
        intent: 'analytics',
        reply: 'The HR Reports Builder is restricted to HR Admin, Executive, Manager, and IT Admin.',
        thought: 'Thought for 0.6s · Matched report-builder · Denied for employee',
        isAccessRestricted: true,
        restrictedFeature: 'HR Reports Builder',
        restrictedRequiredRoles: ['hr-admin', 'executive', 'manager', 'it-admin'],
        followUps: ['Show my dashboard', 'My assets'],
      }
    }
    return {
      intent: 'analytics',
      analyticsTab: 'reports',
      reply: 'Opening the custom HR Reports Builder with column selection, grouping, and safe exports.',
      thought: `Thought for 0.6s · Matched report-builder · Scoped for ${role}`,
      followUps: ['Analytics center', 'Hiring funnel', 'Attendance analytics'],
    }
  }

  if (containsAny(lower, ANALYTICS_RECRUIT_KEYS)) {
    if (role === 'employee' || role === 'it-admin') {
      return {
        intent: 'analytics',
        reply: 'Recruitment & hiring funnel analytics are restricted.',
        thought: `Thought for 0.6s · Matched recruitment-analytics · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'Recruitment & Hiring Analytics',
        restrictedRequiredRoles: ['hr-admin', 'executive', 'manager'],
        followUps: ['Show my dashboard', 'Assets & Inventory'],
      }
    }
    return {
      intent: 'analytics',
      analyticsTab: 'recruitment',
      reply: 'Here is the live Recruitment & Hiring Funnel analytics view.',
      thought: `Thought for 0.6s · Matched recruitment-analytics · Scoped for ${role}`,
      followUps: ['Predictive insights', 'Attendance analytics', 'Report builder'],
    }
  }

  if (containsAny(lower, ANALYTICS_ATTPAY_KEYS)) {
    if (role === 'employee') {
      return {
        intent: 'analytics',
        reply: 'Org-wide attendance and payroll analytics are restricted for employees.',
        thought: 'Thought for 0.6s · Matched attendance-payroll-analytics · Denied for employee',
        isAccessRestricted: true,
        restrictedFeature: 'Attendance & Payroll Analytics',
        restrictedRequiredRoles: ['hr-admin', 'executive', 'manager'],
        followUps: ['Show my dashboard', 'My payslip'],
      }
    }
    return {
      intent: 'analytics',
      analyticsTab: 'attendance-payroll',
      reply: '',
      thought: `Thought for 0.6s · Matched attendance-payroll-analytics · Scoped for ${role}`,
      followUps: ['Hiring funnel', 'Payroll forecast', 'Report builder'],
    }
  }

  if (containsAny(lower, ANALYTICS_GENERAL_KEYS)) {
    if (role === 'employee') {
      return {
        intent: 'analytics',
        reply: 'Organization analytics are restricted for employees. Ask for your dashboard or payslip instead.',
        thought: 'Thought for 0.6s · Matched analytics-center · Denied for employee',
        isAccessRestricted: true,
        restrictedFeature: 'Analytics & AI Insights Suite',
        restrictedRequiredRoles: ['hr-admin', 'executive', 'manager', 'it-admin'],
        followUps: ['Show my dashboard', 'My assets', 'Announcements'],
      }
    }
    const queryTail = lower.startsWith('ask data') ? trimmed.slice(8).trim() : undefined
    return {
      intent: 'analytics',
      analyticsTab: 'ai-center',
      analyticsQuery: queryTail || undefined,
      reply: 'Opening the AI Analytics Center. Ask any question about your live HR data.',
      thought: `Thought for 0.6s · Matched analytics-center · Scoped for ${role}`,
      followUps: ['Payroll forecast', 'Hiring funnel', 'Report builder'],
    }
  }

  // 1.2. Announcements & Noticeboard (smart sub-routing + RBAC)
  if (containsAny(lower, ANN_POST_KEYS)) {
    if (role === 'employee') {
      return {
        intent: 'announcements',
        reply: 'Only HR Admin, Executives, Managers, or IT Admin can publish announcements.',
        thought: `Thought for 0.6s · Matched post-announcement · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'Publish Company Announcements',
        restrictedRequiredRoles: ['hr-admin', 'executive', 'manager', 'it-admin'],
        followUps: ['Announcements', 'Unread notices', 'Show my dashboard'],
      }
    }
    return {
      intent: 'announcements',
      announcementTab: 'manage',
      reply: 'Opening the Noticeboard composer so you can draft, schedule, or publish an update.',
      thought: `Thought for 0.6s · Matched post-announcement · Opened Create / Manage tab`,
      followUps: ['Announcements', 'Read tracking', 'Show my dashboard'],
    }
  }

  if (containsAny(lower, ANN_TRACK_KEYS)) {
    if (role === 'employee') {
      return {
        intent: 'announcements',
        reply: 'Read tracking rosters are restricted to HR Admin, Executives, Managers, and IT Admin.',
        thought: `Thought for 0.6s · Matched read-tracking · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'Announcement Read Tracking',
        restrictedRequiredRoles: ['hr-admin', 'executive', 'manager', 'it-admin'],
        followUps: ['Announcements', 'Show my dashboard'],
      }
    }
    return {
      intent: 'announcements',
      announcementTab: 'tracking',
      reply: 'Showing announcement read receipts and acknowledgement tracking.',
      thought: `Thought for 0.6s · Matched read-tracking · Opened Read Tracking tab`,
      followUps: ['Announcements', 'Post announcement', 'Show my dashboard'],
    }
  }

  if (containsAny(lower, ANN_UNREAD_KEYS)) {
    return {
      intent: 'announcements',
      announcementTab: 'feed',
      announcementFilter: 'unread',
      reply: 'Showing your unread announcements.',
      thought: 'Thought for 0.6s · Matched unread-notices · Filtered Feed to Unread',
      followUps: ['All announcements', 'Show my dashboard'],
    }
  }

  if (containsAny(lower, ANN_PINNED_KEYS)) {
    return {
      intent: 'announcements',
      announcementTab: 'feed',
      announcementFilter: 'pinned',
      reply: 'Showing pinned and urgent company notices.',
      thought: 'Thought for 0.6s · Matched pinned-notices · Filtered Feed to Pinned',
      followUps: ['Unread notices', 'Show my dashboard'],
    }
  }

  if (containsAny(lower, ANN_GENERAL_KEYS)) {
    return {
      intent: 'announcements',
      announcementTab: 'feed',
      announcementFilter: 'all',
      reply: 'Here is the Company Announcements & Noticeboard.',
      thought: `Thought for 0.6s · Matched announcements · Scoped for ${role}`,
      followUps:
        role === 'employee'
          ? ['Unread notices', 'Pinned notice', 'Show my dashboard']
          : ['Post announcement', 'Read tracking', 'Show my dashboard'],
    }
  }

  // 1. Help / Capabilities
  if (containsAny(lower, HELP_KEYS)) {
    return {
      intent: 'help',
      reply: 'Here is what you can ask Ofc360 right now—in English or Hinglish.',
      thought: `Thought for 0.6s · Listed capabilities for ${role}`,
      followUps: ['Show my dashboard', 'Add a new employee', 'View Org Tree'],
    }
  }

  // 1.5. Security & Trust Center / Privacy / Terms / Data Controls
  if (containsAny(lower, TRUST_CONTROLS_KEYS)) {
    return {
      intent: 'trust-center',
      trustTab: 'controls',
      reply: 'Here is a quick trust overview. Open My Data & Controls to manage consents, delete your enrolled face, or export your own records.',
      thought: 'Thought for 0.6s · Matched data-controls · Opened Trust summary card',
      followUps: ['Security Center', 'Privacy Policy', 'Show my dashboard'],
    }
  }
  if (containsAny(lower, TRUST_PRIVACY_KEYS)) {
    return {
      intent: 'trust-center',
      trustTab: 'privacy',
      reply: 'Here is how Ofc360 handles personal, face, location, and voice data transparently.',
      thought: 'Thought for 0.6s · Matched privacy-policy · Opened Trust summary card',
      followUps: ['Security Center', 'Terms & Conditions', 'Manage my data'],
    }
  }
  if (containsAny(lower, TRUST_TERMS_KEYS)) {
    return {
      intent: 'trust-center',
      trustTab: 'terms',
      reply: 'Here is a summary of Ofc360’s Terms & Conditions and legal guidelines.',
      thought: 'Thought for 0.6s · Matched terms · Opened Trust summary card',
      followUps: ['Privacy Policy', 'Security Center', 'Show my dashboard'],
    }
  }
  if (containsAny(lower, TRUST_SECURITY_KEYS) && !lower.includes('it access')) {
    return {
      intent: 'trust-center',
      trustTab: 'security',
      reply: 'Here is Ofc360’s Security & Trust summary covering RBAC, mic/camera safety, and data controls.',
      thought: 'Thought for 0.6s · Matched trust-center · Opened Trust summary card',
      followUps: ['Privacy Policy', 'Terms & Conditions', 'Manage my data'],
    }
  }

  // 2. Add Employee (RBAC checked)
  if (containsAny(lower, ADD_EMP_KEYS)) {
    if (role !== 'hr-admin' && role !== 'it-admin') {
      return {
        intent: 'add-employee',
        reply: 'Adding employees requires HR Admin permissions.',
        thought: `Thought for 0.8s · Matched add-employee · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'Add Employee Onboarding Form',
        restrictedRequiredRoles: ['hr-admin'],
        followUps: ['Show my dashboard', 'View Org Tree', 'All employees'],
      }
    }
    if (role === 'it-admin') {
      return {
        intent: 'add-employee',
        reply: 'Employee creation is managed by HR Admin. You can review IT access requests instead.',
        thought: `Thought for 0.7s · Matched add-employee · Read-only for it-admin`,
        isAccessRestricted: true,
        restrictedFeature: 'Add Employee Onboarding Form',
        restrictedRequiredRoles: ['hr-admin'],
        followUps: ['IT access & SSO', 'Show my dashboard', 'All employees'],
      }
    }
    return {
      intent: 'add-employee',
      reply: '',
      thought: `Thought for 0.8s · Matched add-employee · Verified hr-admin access`,
      followUps: ['Show my dashboard', 'All employees', 'View Org Tree'],
    }
  }

  // 3. Dashboard
  if (containsAny(lower, DASHBOARD_KEYS)) {
    return {
      intent: 'dashboard',
      reply: '',
      thought: `Thought for 0.7s · Matched dashboard · Loaded ${role} view`,
      followUps: ['View Org Tree', 'Pending leaves', 'All employees'],
    }
  }

  // 4. Org Tree / Orbital Tree
  if (containsAny(lower, ORG_KEYS)) {
    return {
      intent: 'org-tree',
      reply: '',
      thought: `Thought for 0.9s · Matched org-tree · Synced ${employees.length} live profiles`,
      followUps: ['All employees', 'Show my dashboard', 'Add a new employee'],
    }
  }

  // 4.5. IT & Office Asset Management (smart sub-routing + RBAC)
  if (containsAny(lower, ASSET_MY_KEYS)) {
    return {
      intent: 'assets',
      assetTab: 'my-assets',
      reply: 'Here are your assigned devices and handover acknowledgements.',
      thought: 'Thought for 0.6s · Matched my-assets · Opened My Assets tab',
      followUps: ['Request laptop', 'Report damage', 'Show my dashboard'],
    }
  }

  if (containsAny(lower, ASSET_LICENSE_KEYS)) {
    if (role === 'employee' || role === 'manager') {
      return {
        intent: 'assets',
        reply: 'Software license management is restricted to IT Admin, HR Admin, and Executive roles.',
        thought: `Thought for 0.6s · Matched software-licenses · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'Software Licenses & Seat Management',
        restrictedRequiredRoles: ['it-admin', 'hr-admin', 'executive'],
        followUps: ['My assets', 'Show my dashboard'],
      }
    }
    return {
      intent: 'assets',
      assetTab: 'licenses',
      reply: 'Here are Ofc360’s active software licenses, seat capacity, and upcoming renewals.',
      thought: `Thought for 0.6s · Matched software-licenses · Opened Licenses tab`,
      followUps: ['Inventory', 'Asset audit', 'Show my dashboard'],
    }
  }

  if (containsAny(lower, ASSET_ANALYTICS_KEYS)) {
    if (role === 'employee' || role === 'manager') {
      return {
        intent: 'assets',
        reply: 'Asset valuation, expiring warranties, and offboarding clearance are restricted.',
        thought: `Thought for 0.6s · Matched asset-analytics · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'Asset Analytics & Offboarding Clearance',
        restrictedRequiredRoles: ['it-admin', 'hr-admin', 'executive'],
        followUps: ['My assets', 'Show my dashboard'],
      }
    }
    return {
      intent: 'assets',
      assetTab: 'analytics',
      reply: 'Showing asset valuation estimates, warranty expiries, and offboarding clearances.',
      thought: 'Thought for 0.7s · Matched asset-analytics · Opened Analytics & Clearance tab',
      followUps: ['Inventory', 'Repairs', 'Show my dashboard'],
    }
  }

  if (containsAny(lower, ASSET_REPAIR_KEYS)) {
    return {
      intent: 'assets',
      assetTab: role === 'employee' || role === 'manager' ? 'my-assets' : 'repairs',
      reply:
        role === 'employee' || role === 'manager'
          ? 'Open Report Issue on your device card below to log a repair ticket.'
          : 'Here are active hardware repair and maintenance tickets.',
      thought: `Thought for 0.6s · Matched asset-repairs · Scoped for ${role}`,
      followUps: ['My assets', 'Inventory', 'Show my dashboard'],
    }
  }

  if (containsAny(lower, ASSET_REQUEST_KEYS)) {
    return {
      intent: 'assets',
      assetTab: 'requests',
      reply: 'Here is the asset request queue and quick request form.',
      thought: `Thought for 0.6s · Matched asset-requests · Opened Requests tab`,
      followUps: ['My assets', 'Inventory', 'Show my dashboard'],
    }
  }

  if (containsAny(lower, ASSET_ADD_KEYS)) {
    if (role !== 'it-admin' && role !== 'hr-admin') {
      return {
        intent: 'assets',
        reply: 'Registering new hardware assets is restricted to HR Admin and IT Admin.',
        thought: `Thought for 0.6s · Matched add-asset · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'Register New Hardware Asset',
        restrictedRequiredRoles: ['hr-admin', 'it-admin'],
        followUps: ['Request laptop', 'My assets', 'Show my dashboard'],
      }
    }
    return {
      intent: 'assets',
      assetTab: 'inventory',
      openAddAssetModal: true,
      reply: '',
      thought: 'Thought for 0.6s · Matched add-asset · Opened Add Asset form',
      followUps: ['Repairs', 'Licenses', 'Asset audit'],
    }
  }

  if (containsAny(lower, ASSET_ASSIGN_KEYS)) {
    if (role !== 'it-admin') {
      return {
        intent: 'assets',
        reply: 'Assigning or processing asset handovers is restricted to IT Admin.',
        thought: `Thought for 0.6s · Matched assign-asset · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'Assign / Handover Asset',
        restrictedRequiredRoles: ['it-admin'],
        followUps: ['My assets', 'Asset clearance', 'Show my dashboard'],
      }
    }
    const matchedEmp = employees.find((e) =>
      lower.includes(e.name.toLowerCase().split(' ')[0])
    )
    return {
      intent: 'assets',
      assetTab: 'inventory',
      preselectedEmployeeId: matchedEmp?.id,
      reply: matchedEmp
        ? `Ready to assign an In Stock asset to ${matchedEmp.name}. Select a device in Inventory below.`
        : 'Select any In Stock device in Inventory to assign or handover.',
      thought: 'Thought for 0.7s · Matched assign-asset · Opened Inventory tab',
      followUps: ['Asset requests', 'My assets', 'Asset audit'],
    }
  }

  if (containsAny(lower, ASSET_GENERAL_KEYS)) {
    return {
      intent: 'assets',
      assetTab: role === 'employee' ? 'my-assets' : 'inventory',
      reply: '',
      thought: `Thought for 0.7s · Matched assets · Scoped for ${role}`,
      followUps:
        role === 'employee'
          ? ['Request laptop', 'Report damage', 'Show my dashboard']
          : ['Asset requests', 'Licenses', 'Asset clearance'],
    }
  }

  // 5. IT Assets & SSO Access
  if (containsAny(lower, IT_ACCESS_KEYS)) {
    if (role === 'employee' || role === 'manager') {
      return {
        intent: 'it-access',
        reply: 'IT security, device assignments, and SSO access controls are restricted.',
        thought: `Thought for 0.7s · Matched it-access · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'IT Assets & SSO Access Control',
        restrictedRequiredRoles: ['it-admin', 'hr-admin', 'executive'],
        followUps: ['Show my dashboard', 'Apply leave', 'View Org Tree'],
      }
    }
    return {
      intent: 'it-access',
      reply:
        role === 'it-admin'
          ? 'Showing live SSO requests and laptop inventory. Unverified sign-ins default to Pending / Read-Only.'
          : 'Showing a read-only summary of IT assets and pending SSO access requests.',
      thought: `Thought for 0.8s · Matched it-access · Checked ${role} permissions`,
      followUps: ['Show my dashboard', 'All employees', 'View Org Tree'],
    }
  }

  // 6. Payroll Suite (14 modules smart sub-routing + RBAC)
  if (containsAny(lower, PAYROLL_KEYS)) {
    let payrollTab: PayrollSuiteTabId = 'overview'
    let payrollSubTab: string | undefined

    if (containsAny(lower, ['payslip', 'salary slip', 'download slip'])) {
      payrollTab = 'comp-people'; payrollSubTab = 'payslips'
    } else if (containsAny(lower, ['final settlement', 'fnf', 'full and final', 'exit settlement', 'leave encashment', 'gratuity'])) {
      payrollTab = 'comp-people'; payrollSubTab = 'fnf'
    } else if (containsAny(lower, ['salary revision', 'increment', 'appraisal', 'hike', 'compensation history'])) {
      payrollTab = 'comp-people'; payrollSubTab = 'revisions'
    } else if (containsAny(lower, ['salary structure', 'ctc breakup', 'payroll rules', 'pay components'])) {
      payrollTab = 'comp-people'; payrollSubTab = 'structures'
    } else if (containsAny(lower, ['reimbursement', 'expense claim', 'claim bill', 'travel claim', 'petrol bill'])) {
      payrollTab = 'inputs-claims'; payrollSubTab = 'reimbursements'
    } else if (containsAny(lower, ['variable input', 'bonus', 'overtime', 'incentive', 'arrears', 'deduction', 'lop'])) {
      payrollTab = 'inputs-claims'; payrollSubTab = 'variable-inputs'
    } else if (containsAny(lower, ['tds', 'statutory', 'epf', 'esi', 'professional tax', 'form 16', 'investment declaration'])) {
      payrollTab = 'compliance-reports'; payrollSubTab = 'statutory'
    } else if (containsAny(lower, ['payroll report', 'salary register', 'cost sheet', 'bank advice'])) {
      payrollTab = 'compliance-reports'; payrollSubTab = 'reports'
    } else if (containsAny(lower, ['salary payment', 'disbursement', 'reconcile', 'utr', 'bank payout', 'neft'])) {
      payrollTab = 'run-cycle'; payrollSubTab = 'payments'
    } else if (containsAny(lower, ['approve payroll', 'payroll approval', 'review payroll'])) {
      payrollTab = 'run-cycle'; payrollSubTab = 'approval'
    } else if (containsAny(lower, ['payroll preview', 'salary breakdown', 'net pay preview'])) {
      payrollTab = 'run-cycle'; payrollSubTab = 'preview'
    } else if (containsAny(lower, ['payroll validation', 'salary errors', 'check payroll', 'discrepancy'])) {
      payrollTab = 'run-cycle'; payrollSubTab = 'validation'
    } else if (containsAny(lower, ['payroll run', 'payroll period', 'run salary', 'monthly cycle', 'lock payroll'])) {
      payrollTab = 'run-cycle'; payrollSubTab = 'periods'
    }

    if (role === 'employee' && payrollTab === 'overview') {
      payrollTab = 'comp-people'; payrollSubTab = 'payslips'
    }
    if ((role === 'manager' || role === 'it-admin') && payrollTab === 'overview') {
      payrollTab = 'inputs-claims'; payrollSubTab = role === 'manager' ? 'variable-inputs' : 'reimbursements'
    }

    return {
      intent: 'payroll',
      payrollTab,
      payrollSubTab,
      reply:
        role === 'employee'
          ? 'Opening your self-service Payroll view (payslips, reimbursements & tax declarations).'
          : 'Opening the Ofc360 14-module Payroll Suite.',
      thought: `Thought for 0.8s · Matched payroll (${payrollTab}/${payrollSubTab ?? 'default'}) · Scoped for ${role}`,
      followUps:
        role === 'employee'
          ? ['My payslip', 'Reimbursements', 'TDS declarations']
          : ['Payroll validation', 'Variable inputs', 'Payslips', 'Payroll reports'],
    }
  }

  // 6.5. Smart Attendance — Geofence Settings (HR Admin only)
  if (containsAny(lower, GEOFENCE_KEYS)) {
    if (role !== 'hr-admin') {
      return {
        intent: 'smart-attendance',
        reply: 'Office geofence settings can only be modified by HR Admin.',
        thought: `Thought for 0.7s · Matched geofence-settings · Denied for ${role}`,
        isAccessRestricted: true,
        restrictedFeature: 'Office Geofence Settings',
        restrictedRequiredRoles: ['hr-admin'],
        followUps: ['Mark attendance', 'Attendance logs', 'Show my dashboard'],
      }
    }
    return {
      intent: 'smart-attendance',
      initialTab: 'locations',
      reply: 'Here are the live office geofence locations. Adjust coordinates, radius, or remote rules below.',
      thought: 'Thought for 0.7s · Matched geofence-settings · Opened Locations tab',
      followUps: ['Mark attendance', 'Attendance logs', 'Show my dashboard'],
    }
  }

  // 6.6. Smart Attendance — Logs / Report
  if (containsAny(lower, ATTENDANCE_LOG_KEYS)) {
    return {
      intent: 'smart-attendance',
      initialTab: 'logs',
      reply: 'Showing live smart attendance logs scoped to your role.',
      thought: `Thought for 0.7s · Matched attendance-logs · Scoped for ${role}`,
      followUps: ['Mark attendance', 'Open dashboard', 'All employees'],
    }
  }

  // 6.7. Smart Attendance — Face + Location Punch / Enroll
  if (containsAny(lower, SMART_PUNCH_KEYS)) {
    return {
      intent: 'smart-attendance',
      initialTab: 'punch',
      reply: 'Smart Attendance is ready. Center your face and confirm your GPS location to punch in or out.',
      thought: `Thought for 0.8s · Matched smart-attendance · Opened Punch camera view`,
      followUps: ['Attendance logs', 'Show my dashboard', 'Apply leave'],
    }
  }

  // 6.9 Documents & ID Card Studio
  const DOC_KEYS = [
    'document',
    'documents',
    'docuemnt',
    'docs',
    'letter',
    'generate letter',
    'create letter',
    'custom letter',
    'kagaz',
    'patra',
    'certificate',
    'memo',
    'offer letter',
    'appointment letter',
    'joining letter',
    'confirmation letter',
    'experience letter',
    'relieving letter',
    'increment letter',
    'salary revision letter',
    'promotion letter',
    'warning letter',
    'show cause',
    'noc',
    'address proof',
    'employment verification',
    'internship certificate',
    'appreciation letter',
    'id card',
    'identity card',
    'employee card',
    'staff card',
    'lanyard',
    'badge',
    'mera id card',
    'print id',
    'bulk id',
    'reissue id',
    'letterhead',
    'signature',
    'stamp',
    'seal',
    'document template',
    'issued documents',
    'request letter',
  ]
  if (containsAny(lower, DOC_KEYS)) {
    let documentTab: DocumentsSuiteTabId = 'letters'
    let documentSubView: 'issued' | 'requests' | 'verify' | undefined
    let preselectedDocType: DocumentType | undefined

    if (containsAny(lower, ['id card', 'identity card', 'employee card', 'staff card', 'lanyard', 'badge', 'mera id', 'print id', 'bulk id', 'reissue id'])) {
      documentTab = 'id-cards'
    } else if (containsAny(lower, ['letterhead', 'signature', 'stamp', 'seal', 'document template'])) {
      documentTab = 'templates'
    } else if (containsAny(lower, ['issued documents', 'document register', 'verify ref', 'verify doc', 'request letter'])) {
      documentTab = 'register'
      documentSubView = lower.includes('request') ? 'requests' : lower.includes('verify') ? 'verify' : 'issued'
    }

    if (lower.includes('offer')) preselectedDocType = lower.includes('intern') ? 'Internship Offer' : 'Offer Letter'
    else if (lower.includes('appointment') || lower.includes('joining')) preselectedDocType = 'Appointment Letter'
    else if (lower.includes('intern')) preselectedDocType = 'Internship Completion'
    else if (lower.includes('confirm')) preselectedDocType = 'Confirmation Letter'
    else if (lower.includes('increment') || lower.includes('revision')) preselectedDocType = 'Salary Revision / Increment'
    else if (lower.includes('promotion')) preselectedDocType = 'Promotion Letter'
    else if (lower.includes('experience')) preselectedDocType = 'Experience Certificate'
    else if (lower.includes('relieving')) preselectedDocType = 'Relieving Letter'
    else if (lower.includes('warning') || lower.includes('show cause')) preselectedDocType = 'Warning / Show-Cause'
    else if (lower.includes('address proof') || lower.includes('verification')) preselectedDocType = 'Address Proof / Verification'
    else if (lower.includes('noc')) preselectedDocType = 'NOC'
    else if (lower.includes('appreciation')) preselectedDocType = 'Appreciation Certificate'

    const matchedEmp = employees.find((e) => {
      const first = e.name.toLowerCase().split(' ')[0]
      return lower.includes(e.name.toLowerCase()) || (first.length >= 3 && lower.includes(first))
    })

    const isRestrictedTemplates =
      documentTab === 'templates' && (role === 'employee' || role === 'manager')
    if (isRestrictedTemplates) {
      return {
        intent: 'documents',
        isAccessRestricted: true,
        restrictedFeature: 'Letterhead, Seal & Templates',
        restrictedRequiredRoles: ['hr-admin', 'executive', 'it-admin'],
        reply: 'Letterhead and template settings are restricted to HR Admin, Executive, and IT Admin roles.',
        thought: `Thought for 0.6s · Matched documents (templates) · Blocked for ${role}`,
        followUps: ['My ID card', 'Request letter', 'Show my dashboard'],
      }
    }

    return {
      intent: 'documents',
      documentTab,
      documentSubView,
      preselectedDocType,
      preselectedEmployeeId: lower.includes('mera id') ? undefined : matchedEmp?.id,
      reply:
        documentTab === 'id-cards'
          ? 'ID Card Studio is open. Preview, customize, download crisp 300 DPI PNGs, or print CR80 sheets.'
          : documentTab === 'templates'
          ? 'Templates & Brand settings are open. Configure your letterhead, seal, and authorized signatory.'
          : documentTab === 'register'
          ? 'Issued Documents & Requests register is open.'
          : 'Documents & ID Card Studio is open. Pick a template or start a custom letter with live merge tags.',
      thought: `Thought for 0.7s · Matched documents · Opened ${documentTab}${preselectedDocType ? ` (${preselectedDocType})` : ''}`,
      followUps: ['ID Card Studio', 'Issued documents', 'Show my dashboard'],
    }
  }

  // 6.95 Recruitment & Hiring (ATS) — skip when explicitly asking for analytics/funnel
  const REC_KEYS = [
    'recruitment',
    'requrement',
    'requremnt',
    'hiring',
    'ats',
    'bharti',
    'naukri',
    'vacancies',
    'open roles',
    'job openings',
    'job requisition',
    'create job',
    'new opening',
    'post job',
    'approve requisition',
    'candidates',
    'applicants',
    'pipeline',
    'kanban',
    'shortlist',
    'screening',
    'add candidate',
    'interview',
    'schedule interview',
    'scorecard',
    'release offer',
    'extend offer',
    'hire candidate',
    'convert to employee',
    'onboarding handoff',
    'referral',
    'refer friend',
    'careers page',
    'apply job',
    'my referrals',
  ]
  if (
    containsAny(lower, REC_KEYS) &&
    !lower.includes('analytics') &&
    !lower.includes('funnel')
  ) {
    let recruitmentTab: RecruitmentTabId = 'jobs'
    let recruitmentOpenCreate = false

    if (containsAny(lower, ['candidate', 'applicant', 'pipeline', 'kanban', 'shortlist', 'screening'])) {
      recruitmentTab = 'pipeline'
    } else if (containsAny(lower, ['interview', 'scorecard', 'panel'])) {
      recruitmentTab = 'interviews'
    } else if (containsAny(lower, ['offer', 'hire candidate', 'convert to employee', 'onboarding handoff'])) {
      recruitmentTab = 'offers'
    } else if (containsAny(lower, ['referral', 'refer friend', 'careers', 'apply job', 'my referrals'])) {
      recruitmentTab = 'careers'
    }

    if (containsAny(lower, ['create job', 'new opening', 'post job', 'add candidate'])) {
      recruitmentOpenCreate = true
    }

    return {
      intent: 'recruitment',
      recruitmentTab,
      recruitmentOpenCreate,
      reply: '',
      thought: `Thought for 0.7s · Matched recruitment · Opened ${recruitmentTab}`,
      followUps: ['Pipeline (ATS)', 'Interviews', 'Careers & Referrals'],
    }
  }

  // 6.97 Performance Management Suite
  const PERF_KEYS = [
    'performance',
    'perfomance',
    'performnce',
    'appraisal',
    'evaluation',
    'rating',
    'pradarshan',
    'okr',
    'okrs',
    'goal',
    'goals',
    'key result',
    'my goals',
    'self review',
    'self assessment',
    'manager review',
    'pending reviews',
    '360',
    'peer feedback',
    'feedback',
    'kudos',
    'praise',
    'recognition',
    'shoutout',
    '1:1',
    'one on one',
    '1 on 1',
    'coaching',
    'calibration',
    '9 box',
    'nine box',
    'rating distribution',
    'pip',
    'improvement plan',
    'performance plan',
  ]
  if (containsAny(lower, PERF_KEYS)) {
    let performanceTab: PerformanceTabId = 'goals'
    let performanceScope: 'my' | 'team' | 'department' | 'company' | undefined

    if (containsAny(lower, ['self review', 'self assessment', 'manager review', 'pending review', 'appraisal', 'evaluation'])) {
      performanceTab = 'appraisals'
    } else if (containsAny(lower, ['360', 'peer feedback', 'feedback', 'kudos', 'praise', 'recognition', 'shoutout'])) {
      performanceTab = 'feedback'
    } else if (containsAny(lower, ['1:1', 'one on one', '1 on 1', 'coaching'])) {
      performanceTab = 'one-on-ones'
    } else if (containsAny(lower, ['calibration', '9 box', 'nine box', 'rating distribution', 'pip', 'improvement plan', 'performance plan'])) {
      performanceTab = 'calibration'
    }

    if (lower.includes('my goal')) performanceScope = 'my'
    else if (lower.includes('team goal')) performanceScope = 'team'

    const matchedEmp = employees.find((e) => {
      const first = e.name.toLowerCase().split(' ')[0]
      return lower.includes(e.name.toLowerCase()) || (first.length >= 3 && lower.includes(first))
    })

    return {
      intent: 'performance',
      performanceTab,
      performanceScope,
      preselectedEmployeeId: matchedEmp?.id,
      reply:
        performanceTab === 'appraisals'
          ? 'Appraisals workspace is open. Review cycle progress, submit self-reviews, or compare ratings side-by-side.'
          : performanceTab === 'feedback'
          ? '360° Feedback & Kudos wall is open.'
          : performanceTab === 'one-on-ones'
          ? '1:1s & Check-ins hub is open. Shared agendas, action items, and private manager scratchpads stay neatly separated.'
          : performanceTab === 'calibration'
          ? 'Calibration & Coaching Plans workspace is open.'
          : 'Performance & OKRs suite is open. Track Company, Department, and Individual goals with live check-ins.',
      thought: `Thought for 0.7s · Matched performance · Opened ${performanceTab}`,
      followUps: ['My goals', 'Self review', 'Give kudos', '1:1s'],
    }
  }

  // 6.99 Apps & Plugins Manager
  const PLUGIN_KEYS = [
    'plugin',
    'plugins',
    'apps',
    'addons',
    'add-ons',
    'extensions',
    'manage apps',
    'manage plugins',
    'enable module',
    'disable module',
    'modules',
  ]
  if (containsAny(lower, PLUGIN_KEYS)) {
    return {
      intent: 'plugins',
      reply: 'Apps & Plugins manager is open. Toggle optional modules ON or OFF anytime.',
      thought: 'Thought for 0.5s · Matched plugins · Opened toggleable apps manager',
      followUps: ['Show my dashboard', 'Directory', 'Org Tree'],
    }
  }

  // 6.995 Celebrations & Greeting Settings
  const GREETING_SETTING_KEYS = [
    'change greeting',
    'greeting settings',
    'greeting language',
    'change language',
  ]
  if (containsAny(lower, GREETING_SETTING_KEYS)) {
    return {
      intent: 'greeting-settings',
      reply: 'Opening Greeting & Language preferences.',
      thought: 'Thought for 0.4s · Matched greeting-settings',
      followUps: ['Show my dashboard', 'Celebrations'],
    }
  }

  const CELEBRATION_KEYS = [
    'birthday',
    'birthdays',
    'aaj kiska birthday',
    'work anniversary',
    'anniversary',
    'celebrations',
    'team wishes',
    'greeting card',
  ]
  if (containsAny(lower, CELEBRATION_KEYS)) {
    return {
      intent: 'celebrations',
      reply: 'Here are upcoming birthdays and work anniversaries across the team.',
      thought: 'Thought for 0.5s · Matched celebrations',
      followUps: ['Give kudos', 'Announcements', 'Show my dashboard'],
    }
  }

  // 6.998 Offboarding & Exit Management (skip 'fnf' so Payroll #9 keeps it)
  const EXIT_KEYS = [
    'offboarding',
    'offbording',
    'ofboarding',
    'exit',
    'exits',
    'exit process',
    'separation',
    'resign',
    'resignation',
    'istifa',
    'notice period',
    'last working day',
    'lwd',
    'clearance',
    'no dues',
    'noc exit',
    'kt',
    'knowledge transfer',
    'handover',
    'exit checklist',
    'exit interview',
    'exit survey',
    'alumni',
    'farewell',
    'rehire',
    'early release',
    'notice buyout',
    'withdraw resignation',
    'backfill',
  ]
  if (containsAny(lower, EXIT_KEYS) && !lower.includes('fnf') && !lower.includes('full and final')) {
    let offboardingTab: OffboardingTabId = 'active'
    if (containsAny(lower, ['resign', 'istifa', 'early release', 'notice buyout', 'withdraw', 'separation'])) {
      offboardingTab = 'resignations'
    } else if (containsAny(lower, ['clearance', 'no dues', 'kt', 'handover', 'checklist'])) {
      offboardingTab = 'clearances'
    } else if (containsAny(lower, ['exit interview', 'exit survey', 'alumni', 'farewell'])) {
      offboardingTab = 'survey'
    } else if (containsAny(lower, ['policy', 'template'])) {
      offboardingTab = 'policies'
    }
    return {
      intent: 'offboarding',
      offboardingTab,
      reply:
        offboardingTab === 'resignations'
          ? 'Resignations & Exit Requests view is open.'
          : offboardingTab === 'clearances'
          ? 'Clearances & KT checklist is open with live sync across assets, IT, payroll, and documents.'
          : offboardingTab === 'survey'
          ? 'Exit Survey, anonymized insights, and opt-in Alumni Directory are open.'
          : 'Offboarding & Exit Management suite is open.',
      thought: `Thought for 0.6s · Matched offboarding · Opened ${offboardingTab}`,
      followUps: ['Clearances & KT', 'Exit Survey & Alumni', 'Show my dashboard'],
    }
  }

  // 6.999 Governance Suite (Culture, Policies, POSH & IC, Grievance, Surveys & Audit)
  const GOV_KEYS = [
    'governance',
    'govrnance',
    'compliance',
    'ethics',
    'culture',
    'clature',
    'handbook',
    'employee handbook',
    'code of conduct',
    'dei',
    'policy',
    'policies',
    'niyam',
    'acknowledge policy',
    'posh',
    'poso',
    'pocso',
    'icc',
    'internal committee',
    'harassment',
    'safe workplace',
    'posh training',
    'mandatory training',
    'awareness quiz',
    'grievance',
    'whistleblower',
    'ethics hotline',
    'anonymous report',
    'anonymous complaint',
    'shikayat',
    'track complaint',
    'conflict of interest',
    'pulse survey',
    'enps',
    'climate survey',
    'culture survey',
    'compliance calendar',
    'governance audit',
  ]
  if (containsAny(lower, GOV_KEYS)) {
    let governanceTab: GovernanceTabId = 'culture'
    if (containsAny(lower, ['policy', 'policies', 'niyam', 'training', 'quiz'])) {
      governanceTab = 'policies'
    } else if (containsAny(lower, ['posh', 'poso', 'pocso', 'icc', 'internal committee', 'harassment', 'safe workplace'])) {
      governanceTab = 'posh'
    } else if (containsAny(lower, ['grievance', 'whistleblower', 'ethics', 'anonymous', 'shikayat', 'track complaint', 'conflict of interest'])) {
      governanceTab = 'grievance'
    } else if (containsAny(lower, ['pulse', 'enps', 'climate', 'survey', 'calendar', 'audit'])) {
      governanceTab = 'surveys'
    }
    const pocsoNote = lower.includes('pocso')
    return {
      intent: 'governance',
      governanceTab,
      pocsoNote,
      reply: pocsoNote
        ? 'Note: POSH Act, 2013 covers workplace sexual harassment for employees; POCSO Act, 2012 applies to protection of minors.'
        : '',
      thought: `Thought for 0.6s · Matched governance · Opened ${governanceTab}`,
      followUps: ['Policies & Training', 'POSH & IC', 'Pulse Survey'],
    }
  }

  // 6.9995 Shifts, Roster & Timesheets
  const SHIFT_KEYS = [
    'shift',
    'roster',
    'schedule',
    'timesheet',
    'time sheet',
    'billable hours',
    'shift swap',
    'weekly off',
    'night shift',
    'rotational shift',
    'break log',
    'overtime hours',
  ]
  if (containsAny(lower, SHIFT_KEYS)) {
    let shiftTab: ShiftTabId = 'my-schedule'
    if (containsAny(lower, ['roster', 'rotational'])) shiftTab = 'roster'
    else if (containsAny(lower, ['swap'])) shiftTab = 'swaps'
    else if (containsAny(lower, ['approve timesheet', 'overtime'])) shiftTab = 'approvals'
    else if (containsAny(lower, ['shift rule', 'shift template'])) shiftTab = 'rules'
    return {
      intent: 'shifts',
      shiftTab,
      reply:
        shiftTab === 'roster'
          ? 'Team Roster Grid is open with automatic rest-gap and leave conflict warnings.'
          : shiftTab === 'swaps'
          ? 'Shift Swaps queue is open.'
          : shiftTab === 'approvals'
          ? 'Timesheet & Overtime Approvals view is open.'
          : shiftTab === 'rules'
          ? 'Shift Templates & Projects configuration is open.'
          : 'My Schedule & Weekly Timesheet are open.',
      thought: `Thought for 0.6s · Matched shifts · Opened ${shiftTab}`,
      followUps: ['Roster Grid', 'Shift Swaps', 'Show my dashboard'],
    }
  }

  // 6.9997 Onboarding & Pre-Boarding Journey
  const ONB_KEYS = [
    'onboarding',
    'preboarding',
    'pre-boarding',
    'new joiner',
    'day 1',
    'buddy',
    'bgv',
    'background verification',
    'joining checklist',
    'induction',
    'orientation',
    '30 60 90',
  ]
  if (containsAny(lower, ONB_KEYS)) {
    let onboardingTab: OnboardingTabId = 'journeys'
    if (containsAny(lower, ['preboarding', 'pre-boarding', 'portal'])) onboardingTab = 'portal'
    else if (containsAny(lower, ['checklist', 'day 1', 'orientation', '30 60 90'])) onboardingTab = 'checklists'
    else if (containsAny(lower, ['bgv', 'background verification'])) onboardingTab = 'bgv'
    else if (containsAny(lower, ['template'])) onboardingTab = 'templates'
    return {
      intent: 'onboarding',
      onboardingTab,
      reply:
        onboardingTab === 'bgv'
          ? 'BGV & Verification tracker is open (consent timestamp required before checks).'
          : onboardingTab === 'portal'
          ? 'Pre-Boarding Welcome Portal preview is open.'
          : onboardingTab === 'checklists'
          ? 'Day 1–90 Onboarding Checklists are open with live cross-module links.'
          : 'Onboarding & Pre-Boarding Journey hub is open.',
      thought: `Thought for 0.6s · Matched onboarding · Opened ${onboardingTab}`,
      followUps: ['Pre-Boarding Portal', 'Checklists', 'BGV & Verification'],
    }
  }

  // 6.9998 HR & IT Helpdesk (Ticketing + SLA)
  const HELPDESK_KEYS = [
    'helpdesk',
    'ticket',
    'raise ticket',
    'support',
    'it support',
    'hr support',
    'laptop issue',
    'wifi issue',
    'payroll issue',
    'sla',
    'my tickets',
    'faq',
    'knowledge base',
    'shikayat it',
  ]
  if (containsAny(lower, HELPDESK_KEYS)) {
    let helpdeskTab: HelpdeskTabId = 'my-tickets'
    if (containsAny(lower, ['faq', 'knowledge base', 'kb'])) helpdeskTab = 'kb'
    else if (containsAny(lower, ['sla', 'breach', 'analytics'])) helpdeskTab = 'sla'
    else if (
      containsAny(lower, ['queue', 'agent', 'assign', 'escalate']) &&
      (role === 'hr-admin' || role === 'it-admin' || role === 'executive' || role === 'manager')
    ) {
      helpdeskTab = 'queue'
    }
    return {
      intent: 'helpdesk',
      helpdeskTab,
      reply:
        helpdeskTab === 'kb'
          ? 'Helpdesk Knowledge Base is open with searchable FAQs.'
          : helpdeskTab === 'sla'
          ? 'SLA & Analytics dashboard is open with editable business-hour targets.'
          : helpdeskTab === 'queue'
          ? 'Agent Queue is open with SLA health tracking and internal agent notes.'
          : 'HR & IT Helpdesk is open. Raise a ticket or check live FAQ suggestions.',
      thought: `Thought for 0.6s · Matched helpdesk · Opened ${helpdeskTab}`,
      followUps: ['My Tickets', 'Agent Queue', 'Knowledge Base', 'SLA & Analytics'],
    }
  }

  // 6.9999 Travel & Advance Expense Desk
  const TRAVEL_KEYS = [
    'travel',
    'trip',
    'tour',
    'business trip',
    'travel request',
    'travel advance',
    'per diem',
    'mileage',
    'conveyance',
    'fuel claim',
    'expense settlement',
    'itinerary',
  ]
  if (containsAny(lower, TRAVEL_KEYS)) {
    let travelTab: TravelTabId = 'my-trips'
    if (containsAny(lower, ['advance', 'settlement', 'reconcile'])) travelTab = 'advances'
    else if (containsAny(lower, ['per diem', 'travel policy', 'hotel cap'])) travelTab = 'policies'
    else if (containsAny(lower, ['travel analytics', 'travel spend'])) travelTab = 'analytics'
    else if (
      containsAny(lower, ['approve travel', 'trip approval']) &&
      (role === 'manager' || role === 'hr-admin' || role === 'executive')
    ) {
      travelTab = 'approvals'
    }
    return {
      intent: 'travel',
      travelTab,
      reply:
        travelTab === 'advances'
          ? 'Advances & Settlement reconciliation is open.'
          : travelTab === 'policies'
          ? 'Travel Policies, Per-Diem caps & Mileage rates are open.'
          : travelTab === 'approvals'
          ? 'Travel multi-step approval pipeline is open.'
          : travelTab === 'analytics'
          ? 'Travel spend analytics are open.'
          : 'Travel & Advance Expense Desk is open.',
      thought: `Thought for 0.6s · Matched travel · Opened ${travelTab}`,
      followUps: ['My Trips & Claims', 'Approvals', 'Advances & Settlement', 'Policies & Per-Diem'],
    }
  }

  // 6.99995 Room, Desk & Parking Booking
  const BOOKING_KEYS = [
    'book room',
    'meeting room',
    'conference room',
    'book desk',
    'hot desk',
    'seat booking',
    'parking',
    'ev parking',
    'book parking',
    'workspace booking',
    'my bookings',
    'room availability',
  ]
  if (containsAny(lower, BOOKING_KEYS)) {
    let bookingTab: WorkplaceBookingTabId = 'book'
    if (containsAny(lower, ['my bookings', 'check in booking', 'cancel booking'])) bookingTab = 'my-bookings'
    else if (containsAny(lower, ['timeline', 'floor grid', 'room availability'])) bookingTab = 'timeline'
    else if (containsAny(lower, ['manage rooms', 'admin resources'])) bookingTab = 'admin'
    return {
      intent: 'booking',
      bookingTab,
      reply:
        bookingTab === 'my-bookings'
          ? 'Your workspace bookings are open — check in within 15 min of start or download .ics.'
          : bookingTab === 'timeline'
          ? 'Daily room timeline & desk/parking zone grid are open.'
          : bookingTab === 'admin'
          ? 'Workspace resource administration & utilization metrics are open.'
          : 'Room, Desk & Parking Booking is open with live conflict detection.',
      thought: `Thought for 0.6s · Matched booking · Opened ${bookingTab}`,
      followUps: ['Book Space', 'My Bookings', 'Floor Grid / Timeline', 'Admin & Resources'],
    }
  }

  // 6.99998 LMS & Skill Matrix
  const LMS_KEYS = [
    'lms',
    'learning',
    'course',
    'courses',
    'training',
    'skill matrix',
    'skills',
    'skill gap',
    'certification',
    'certifications',
    'learning path',
    'learning budget',
    'upskill',
  ]
  if (containsAny(lower, LMS_KEYS)) {
    let lmsTab: LmsTabId = 'catalog'
    if (containsAny(lower, ['skill matrix', 'skills', 'skill gap'])) lmsTab = 'skills'
    else if (containsAny(lower, ['certification', 'certifications', 'cert'])) lmsTab = 'certifications'
    else if (containsAny(lower, ['learning path'])) lmsTab = 'paths'
    else if (containsAny(lower, ['learning budget', 'stipend'])) lmsTab = 'budget'
    return {
      intent: 'lms',
      lmsTab,
      reply:
        lmsTab === 'skills'
          ? 'Skill Matrix & Gap Heatmap is open.'
          : lmsTab === 'certifications'
          ? 'Certifications tracker is open (expiring certs flagged within 45 days).'
          : lmsTab === 'paths'
          ? 'Curated Learning Paths are open.'
          : lmsTab === 'budget'
          ? 'Learning Budget & Stipend Analytics are open.'
          : 'LMS Catalog & My Learning is open.',
      thought: `Thought for 0.6s · Matched lms · Opened ${lmsTab}`,
      followUps: ['Catalog & My Learning', 'Skill Matrix', 'Certifications', 'Learning Paths'],
    }
  }

  // 6.99999 Field Sales / Client Visit Tracker
  const FIELD_KEYS = [
    'field visit',
    'client visit',
    'field sales',
    'sales visit',
    'check in client',
    'route log',
    'visit tracker',
    'follow up client',
    'odometer',
    'field rep',
  ]
  if (containsAny(lower, FIELD_KEYS)) {
    let fieldVisitsTab: FieldVisitsTabId = 'visits'
    if (containsAny(lower, ['client directory', 'clients'])) fieldVisitsTab = 'clients'
    else if (containsAny(lower, ['route log', 'route'])) fieldVisitsTab = 'route'
    else if (containsAny(lower, ['odometer', 'follow up client', 'conveyance'])) fieldVisitsTab = 'claims'
    else if (containsAny(lower, ['field analytics', 'visit analytics'])) fieldVisitsTab = 'analytics'
    return {
      intent: 'field-visits',
      fieldVisitsTab,
      reply:
        fieldVisitsTab === 'route'
          ? 'Shift-hours-only Route Log is open (no continuous background GPS tracking).'
          : fieldVisitsTab === 'clients'
          ? 'Client Directory is open.'
          : fieldVisitsTab === 'claims'
          ? 'Claims & Overdue Follow-Ups view is open.'
          : fieldVisitsTab === 'analytics'
          ? 'Field visit outcome analytics are open.'
          : 'Field Sales / Client Visit Tracker is open (explicit check-ins only).',
      thought: `Thought for 0.6s · Matched field-visits · Opened ${fieldVisitsTab}`,
      followUps: ['Check-In & My Visits', 'Route Log', 'Client Directory', 'Claims & Follow-Ups'],
    }
  }

  // 7.0 Canteen / Meal & Event Passes
  const CANTEEN_KEYS = [
    'canteen',
    'meal',
    'lunch',
    'food',
    'menu',
    'opt in meal',
    'meal pass',
    'event pass',
    'rsvp',
    'townhall',
    'offsite',
    'office event',
    'caterer',
    'vendor billing',
  ]
  if (containsAny(lower, CANTEEN_KEYS)) {
    let canteenTab: CanteenTabId = 'meals'
    if (containsAny(lower, ['event', 'rsvp', 'townhall', 'offsite'])) canteenTab = 'events'
    else if (containsAny(lower, ['meal pass', 'event pass', 'token'])) canteenTab = 'passes'
    else if (containsAny(lower, ['caterer', 'vendor billing'])) canteenTab = 'vendor'
    return {
      intent: 'canteen',
      canteenTab,
      reply:
        canteenTab === 'events'
          ? 'Office Events & RSVP hub is open.'
          : canteenTab === 'passes'
          ? 'Your digital Meal Tokens & Event Passes are open.'
          : canteenTab === 'vendor'
          ? 'Kitchen Prep Headcount & Vendor Billing are open.'
          : 'Daily Meals menu & cutoff opt-in tracker are open.',
      thought: `Thought for 0.6s · Matched canteen · Opened ${canteenTab}`,
      followUps: ['Daily Meals', 'Office Events & RSVP', 'My Passes', 'Vendor & Billing'],
    }
  }

  // 7.1 Custom Brand, Appearance & Theme Engine
  const BRANDING_KEYS = [
    'theme',
    'dark mode',
    'light mode',
    'branding',
    'white label',
    'whitelabel',
    'custom brand',
    'change logo',
    'change color',
    'brand settings',
    'ofc360 theme',
    'subdomain',
  ]
  if (containsAny(lower, BRANDING_KEYS)) {
    return {
      intent: 'branding',
      reply: 'Appearance & White-Label Branding settings are ready to open.',
      thought: 'Thought for 0.5s · Matched branding & theme settings',
      followUps: ['Show my dashboard', 'Security & Trust'],
    }
  }

  // 7. Attendance & Leave (Full Leave Management Engine)
  if (containsAny(lower, LEAVE_KEYS) || containsAny(lower, ['holiday', 'comp off', 'sandwich rule', 'half day', 'leave policy', 'team leave', 'leave accrual', 'leave balance'])) {
    let leaveTab: LeaveSuiteTabId = 'my-leave'
    if (containsAny(lower, ['team leave', 'team calendar', 'who is on leave'])) leaveTab = 'calendar'
    else if (containsAny(lower, ['approve leave', 'pending leave', 'leave approval'])) leaveTab = 'approvals'
    else if (containsAny(lower, ['accrual', 'comp off', 'ledger', 'balance'])) leaveTab = 'balances'
    else if (containsAny(lower, ['holiday', 'sandwich', 'leave policy', 'blackout'])) leaveTab = 'policies'
    return {
      intent: 'attendance-leave',
      leaveTab,
      reply: '',
      thought: `Thought for 0.6s · Matched leave-engine · Opened ${leaveTab}`,
      followUps: ['Team calendar', 'Leave policies & holidays', 'Show my dashboard'],
    }
  }

  // 8. Directory
  if (containsAny(lower, DIRECTORY_KEYS)) {
    return {
      intent: 'directory',
      reply: '',
      thought: `Thought for 0.6s · Matched directory · Loaded ${employees.length} records`,
      followUps: ['Add a new employee', 'View Org Tree', 'Show my dashboard'],
    }
  }

  // 8.9. Live Break Status (before 'who is' employee search!)
  const BREAK_STATUS_KEYS = [
    'who is on break',
    "who's on break",
    'currently on break',
    'on break',
    'break status',
    'break report',
    'break history',
    'break list',
    'kaun break',
    'break par',
    'break pe',
  ]
  if (containsAny(lower, BREAK_STATUS_KEYS)) {
    const isNameMatch = lower.match(/(?:is\s+)(.+?)(?:\s+on break|\s+break par|\s+break pe)/i)
    const queryName = isNameMatch ? isNameMatch[1].trim() : undefined
    return {
      intent: 'break-status',
      query: queryName,
      reply: '',
      followUps: [],
      thought: `Thought for 0.4s · Matched live break-status · Scoped for ${role}`,
    }
  }

  // 9. Explicit Employee Search OR direct name/dept/city match
  const isExplicitSearch = SEARCH_PREFIXES.some((p) => lower.startsWith(p)) || lower.includes('dikhao')
  const searchQuery = isExplicitSearch ? extractSearchQuery(lower) : lower
  if (isExplicitSearch && !searchQuery) {
    return {
      intent: 'directory',
      reply: 'Type a name, email, department, or employee ID—or browse the live directory below.',
      thought: 'Thought for 0.6s · Matched employee-search · Opened directory picker',
      followUps: ['All employees', 'Add a new employee', 'View Org Tree'],
    }
  }

  const matches = searchEmployees(searchQuery, employees)
  if (matches.length === 1) {
    return {
      intent: 'search-employee',
      reply: `Here is ${matches[0].name}’s profile card.`,
      thought: `Thought for 0.7s · Exact match "${matches[0].name}" (${matches[0].id})`,
      query: searchQuery,
      matchedEmployeeId: matches[0].id,
      matchedEmployeeIds: [matches[0].id],
      followUps: ['View Org Tree', 'All employees', 'Show my dashboard'],
    }
  }

  if (matches.length > 1) {
    return {
      intent: 'search-employee',
      reply: `Found ${matches.length} employees matching “${searchQuery}”. Click any card to open their full profile.`,
      thought: `Thought for 0.7s · Found ${matches.length} matches for "${searchQuery}"`,
      query: searchQuery,
      matchedEmployeeIds: matches.map((m) => m.id),
      followUps: ['All employees', 'View Org Tree', 'Show my dashboard'],
    }
  }

  if (isExplicitSearch) {
    return {
      intent: 'fallback',
      reply: `No employee matched “${searchQuery}”. Try searching by name, ID, or city.`,
      thought: `Thought for 0.6s · 0 matches for "${searchQuery}"`,
      query: searchQuery,
      followUps: ['All employees', 'Add a new employee'],
    }
  }

  // 10. Friendly Fallback
  return {
    intent: 'fallback',
    reply: `I didn’t catch “${trimmed}”. Pick a quick action below or try English/Hinglish commands.`,
    thought: 'Thought for 0.5s · No strong intent match · Showing suggestions',
    followUps: ['Show my dashboard', 'Add a new employee', 'All employees', 'View Org Tree'],
  }
}
