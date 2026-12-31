import { GREETING_TEMPLATES, type TimeBucket } from '../data/greetingCatalog'
import type {
  Employee,
  GreetingPreferences,
  LeaveRequest,
  OfficeOccasion,
  OrgGreetingBannerNote,
  PerformanceReview,
  UserRole,
} from '../types/hrms'

export type SimulatedPersonalEvent =
  | 'none'
  | 'new-joiner'
  | 'birthday'
  | 'anniversary'
  | 'welcome-back'
  | 'weekend'
  | 'active-org-note'
  | 'expired-org-note'

export interface GreetingContextInput {
  role: UserRole
  currentUser: Employee
  employees: Employee[]
  prefs: GreetingPreferences
  occasions: OfficeOccasion[]
  orgBannerNote: OrgGreetingBannerNote | null
  leaveRequests: LeaveRequest[]
  pendingAccessCount: number
  pendingPayrollCount: number
  pendingReviews: PerformanceReview[]
  now?: Date
  rotationSeed?: number
  lastGreetingId?: string
  simulateEvent?: SimulatedPersonalEvent
}

export interface StarterAction {
  label: string
  prompt: string
  kind: 'dashboard' | 'attendance' | 'leave' | 'payroll' | 'add' | 'search' | 'kudos' | 'notice' | 'review'
}

export type MatchedGreetingRule =
  | 'Personal Milestone'
  | 'Occasion'
  | 'Org Note'
  | 'Role Context'
  | 'Time Rotation'

export interface ResolvedGreeting {
  greetingId: string
  matchedRule: MatchedGreetingRule
  headline: string
  contextLine: string | null
  starters: StarterAction[]
  isOccasion: boolean
  occasionTitle?: string
}

/** Minute-accurate time buckets (IST/local): 05:00-08:59, 09:00-11:59, 12:00-16:59, 17:00-20:29, 20:30-04:59 */
export function getTimeBucket(hour: number, minute = 0): TimeBucket {
  const hm = hour * 60 + minute
  if (hm >= 300 && hm < 540) return 'early'
  if (hm >= 540 && hm < 720) return 'morning'
  if (hm >= 720 && hm < 1020) return 'afternoon'
  if (hm >= 1020 && hm < 1230) return 'evening'
  return 'night'
}

function getFirstName(user: Employee, override?: string): string {
  const custom = override?.trim()
  if (custom) return custom
  return user.name.trim().split(/\s+/)[0] || 'there'
}

function formatMonthDay(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${mm}-${dd}`
}

function applyVars(tpl: string, name: string, weekday: string): string {
  return tpl.replace(/\{name\}/g, name).replace(/\{weekday\}/g, weekday)
}

export function resolveSmartGreeting(input: GreetingContextInput): ResolvedGreeting {
  const {
    role,
    currentUser,
    prefs,
    occasions,
    leaveRequests,
    pendingAccessCount,
    pendingPayrollCount,
    pendingReviews,
    rotationSeed = 0,
    lastGreetingId,
    simulateEvent = 'none',
  } = input

  const now = input.now ?? new Date()
  const orgBannerNote =
    simulateEvent === 'active-org-note'
      ? {
          message: 'Simulated Org Note: Wishing everyone a great start to 2027.',
          startsAt: '2020-01-01',
          expiresAt: '2030-12-31',
          active: true,
          updatedByRole: 'hr-admin' as UserRole,
        }
      : simulateEvent === 'expired-org-note'
      ? {
          message: 'EXPIRED NOTE — should never display',
          startsAt: '2024-01-01',
          expiresAt: '2025-01-01',
          active: true,
          updatedByRole: 'hr-admin' as UserRole,
        }
      : input.orgBannerNote

  const name = getFirstName(currentUser, prefs.displayNameOverride)
  const weekday =
    simulateEvent === 'weekend'
      ? 'Sunday'
      : now.toLocaleDateString('en-IN', { weekday: 'long' })
  const todayMD = formatMonthDay(now)
  const todayIso = now.toISOString().slice(0, 10)
  const bucket = getTimeBucket(now.getHours(), now.getMinutes())

  let headline = ''
  let greetingId = ''
  let matchedRule: MatchedGreetingRule = 'Time Rotation'
  let isOccasion = false
  let occasionTitle: string | undefined

  // Priority 1: Personal Milestones
  const isBirthday = simulateEvent === 'birthday' || currentUser.birthMonthDay === todayMD
  const joinDate = new Date(currentUser.joiningDate)
  const daysSinceJoin = !Number.isNaN(joinDate.getTime())
    ? Math.floor((now.getTime() - joinDate.getTime()) / 86400000)
    : 999
  const isNewJoiner = simulateEvent === 'new-joiner' || (daysSinceJoin >= 0 && daysSinceJoin <= 7)
  const yearsAtCompany =
    simulateEvent === 'anniversary'
      ? 2
      : !Number.isNaN(joinDate.getTime()) &&
        formatMonthDay(joinDate) === todayMD &&
        now.getFullYear() > joinDate.getFullYear()
      ? now.getFullYear() - joinDate.getFullYear()
      : 0

  if (isBirthday) {
    headline = `Happy birthday, ${name}${prefs.allowSubtleEmoji ? ' 🎉' : '.'}`
    greetingId = `milestone-birthday-${todayMD}`
    matchedRule = 'Personal Milestone'
    isOccasion = true
    occasionTitle = 'Birthday'
  } else if (yearsAtCompany > 0) {
    headline = `Happy ${yearsAtCompany} year${yearsAtCompany > 1 ? 's' : ''} at Ofc360, ${name}${prefs.allowSubtleEmoji ? ' ✨' : '.'}`
    greetingId = `milestone-anniv-${yearsAtCompany}`
    matchedRule = 'Personal Milestone'
    isOccasion = true
    occasionTitle = 'Work Anniversary'
  } else if (isNewJoiner) {
    headline = `Welcome to Ofc360, ${name}. Let’s get you settled in.`
    greetingId = 'milestone-new-joiner'
    matchedRule = 'Personal Milestone'
  } else if (simulateEvent === 'welcome-back') {
    headline = `Welcome back from leave, ${name}.`
    greetingId = 'milestone-welcome-back'
    matchedRule = 'Personal Milestone'
  }

  // Priority 2: Active Office / Indian Occasion
  if (!headline && prefs.showOccasions) {
    const occ = occasions.find((o) => o.active && o.monthDay === todayMD)
    if (occ) {
      const langKey = prefs.language === 'en-IN' ? 'enIN' : prefs.language === 'hi-IN' ? 'hiIN' : 'hinglish'
      headline = applyVars(occ.greetings[langKey], name, weekday)
      greetingId = `occasion-${occ.id}-${prefs.language}`
      matchedRule = 'Occasion'
      isOccasion = true
      occasionTitle = occ.title
    }
  }

  // Priority 4: Time-of-day + Tone + Language Rotation (avoids back-to-back repeats)
  if (!headline) {
    const pool = GREETING_TEMPLATES[prefs.language][prefs.tone][bucket]
    let idx = Math.abs(rotationSeed + now.getDate()) % pool.length
    let candidateId = `${prefs.language}-${prefs.tone}-${bucket}-${idx}`
    if (pool.length > 1 && lastGreetingId && candidateId === lastGreetingId) {
      idx = (idx + 1) % pool.length
      candidateId = `${prefs.language}-${prefs.tone}-${bucket}-${idx}`
    }
    greetingId = candidateId
    headline = applyVars(pool[idx], name, weekday)
  }

  // Context Line (Priority: Org Banner Note > Role-scoped Live Hint)
  let contextLine: string | null = null
  if (
    orgBannerNote &&
    orgBannerNote.active &&
    orgBannerNote.message.trim() &&
    todayIso >= orgBannerNote.startsAt &&
    todayIso <= orgBannerNote.expiresAt
  ) {
    contextLine = orgBannerNote.message.trim()
    if (matchedRule === 'Time Rotation') matchedRule = 'Org Note'
  } else if (prefs.showWorkContext) {
    const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending').length
    const myPendingSelf = pendingReviews.some(
      (r) => r.employeeId === currentUser.id && r.status === 'Not Started'
    )

    if (role === 'hr-admin') {
      if (pendingLeaves > 0 && pendingPayrollCount > 0) {
        contextLine = `${pendingLeaves} leave request${pendingLeaves > 1 ? 's' : ''} and ${pendingPayrollCount} payroll item${pendingPayrollCount > 1 ? 's' : ''} are waiting for review.`
      } else if (pendingLeaves > 0) {
        contextLine = `${pendingLeaves} leave request${pendingLeaves > 1 ? 's' : ''} waiting for your review today.`
      } else if (pendingPayrollCount > 0) {
        contextLine = `Payroll check-in: ${pendingPayrollCount} input${pendingPayrollCount > 1 ? 's' : ''} still need approval.`
      }
    } else if (role === 'executive') {
      if (pendingPayrollCount > 0) {
        contextLine = `${pendingPayrollCount} payroll item${pendingPayrollCount > 1 ? 's' : ''} awaiting final review.`
      }
    } else if (role === 'manager') {
      if (pendingLeaves > 0) {
        contextLine = `${pendingLeaves} team leave request${pendingLeaves > 1 ? 's' : ''} need your approval.`
      }
    } else if (role === 'it-admin') {
      if (pendingAccessCount > 0) {
        contextLine = `${pendingAccessCount} SSO access request${pendingAccessCount > 1 ? 's' : ''} are waiting in queue.`
      }
    } else {
      if (!currentUser.checkedInToday && bucket !== 'night') {
        contextLine = myPendingSelf
          ? 'You haven’t checked in yet today — your Q4 self-review is also open.'
          : 'You haven’t checked in yet today.'
      } else if (myPendingSelf) {
        contextLine = 'Your Q4 self-review is open whenever you’re ready.'
      }
    }

    if (contextLine && matchedRule === 'Time Rotation') {
      matchedRule = 'Role Context'
    }
  }

  // Dynamic Starters (max 3 crisp links below composer)
  const starters: StarterAction[] = []
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending').length

  if (role === 'employee' && !currentUser.checkedInToday) {
    starters.push({ label: 'Mark face attendance', prompt: 'Mark attendance', kind: 'attendance' })
  } else if (role === 'hr-admin' && pendingLeaves > 0) {
    starters.push({
      label: `Review ${pendingLeaves} leave request${pendingLeaves > 1 ? 's' : ''}`,
      prompt: 'Attendance & leave',
      kind: 'leave',
    })
  } else if (isOccasion && role === 'hr-admin') {
    starters.push({ label: 'Post celebration notice', prompt: 'Announcements', kind: 'notice' })
  } else {
    starters.push({ label: 'Show my dashboard', prompt: 'Show my dashboard', kind: 'dashboard' })
  }

  if (role === 'hr-admin' && pendingPayrollCount > 0) {
    starters.push({ label: 'Review payroll inputs', prompt: 'Payroll approvals', kind: 'payroll' })
  } else if (role === 'employee' && pendingReviews.some((r) => r.employeeId === currentUser.id && r.status === 'Not Started')) {
    starters.push({ label: 'Complete self-review', prompt: 'Self review', kind: 'review' })
  } else {
    starters.push({ label: 'Add a new employee', prompt: 'Add a new employee', kind: 'add' })
  }

  starters.push(
    isOccasion
      ? { label: 'Send team kudos', prompt: 'Give kudos', kind: 'kudos' }
      : { label: 'Search an employee', prompt: 'Search an employee', kind: 'search' }
  )

  return {
    greetingId,
    matchedRule,
    headline,
    contextLine,
    starters: starters.slice(0, 3),
    isOccasion,
    occasionTitle,
  }
}

export interface UpcomingCelebration {
  employee: Employee
  kind: 'Birthday' | 'Work Anniversary'
  dateLabel: string
  daysAway: number
  years?: number
}

export function getUpcomingCelebrations(
  employees: Employee[],
  daysWindow = 30,
  now: Date = new Date()
): UpcomingCelebration[] {
  const results: UpcomingCelebration[] = []
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()

  employees.forEach((emp) => {
    if (emp.birthMonthDay) {
      const [mm, dd] = emp.birthMonthDay.split('-').map(Number)
      if (mm && dd) {
        let next = new Date(now.getFullYear(), mm - 1, dd)
        if (next.getTime() < todayStart) next = new Date(now.getFullYear() + 1, mm - 1, dd)
        const diff = Math.round((next.getTime() - todayStart) / 86400000)
        if (diff <= daysWindow) {
          results.push({
            employee: emp,
            kind: 'Birthday',
            dateLabel: next.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
            daysAway: diff,
          })
        }
      }
    }

    const jd = new Date(emp.joiningDate)
    if (!Number.isNaN(jd.getTime())) {
      let next = new Date(now.getFullYear(), jd.getMonth(), jd.getDate())
      if (next.getTime() < todayStart) next = new Date(now.getFullYear() + 1, jd.getMonth(), jd.getDate())
      const diff = Math.round((next.getTime() - todayStart) / 86400000)
      const yrs = next.getFullYear() - jd.getFullYear()
      if (yrs >= 1 && diff <= daysWindow) {
        results.push({
          employee: emp,
          kind: 'Work Anniversary',
          dateLabel: next.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
          daysAway: diff,
          years: yrs,
        })
      }
    }
  })

  return results.sort((a, b) => a.daysAway - b.daysAway)
}
