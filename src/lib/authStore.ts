import type { UserRole } from '../types/hrms'

export interface AuthUser {
  id: string
  name: string
  email: string
  phone?: string
  companyName?: string
  passwordHash: string
  role: UserRole
  verified: boolean
  pendingOtp?: string
  createdAt: string
}

export interface AuthSession {
  userId: string
  name: string
  email: string
  phone?: string
  companyName?: string
  role: UserRole
  verified: boolean
  loggedInAt: string
}

const USERS_KEY = 'ofc360_auth_users_v1'
const SESSION_KEY = 'ofc360_auth_session_v1'
const SETUP_KEY = 'ofc360_company_setup_v1'

export interface CompanySetupConfig {
  // Company Profile
  companyName: string
  legalEntityName: string
  industry: string
  teamSize: string
  website: string
  companyEmail: string
  companyPhone: string
  hqCity: string
  officeAddress: string
  gstin?: string
  cin?: string
  // HR Admin Info
  hrName: string
  hrEmail: string
  hrPhone: string
  hrDesignation: string
  companyStampDataUrl?: string
  companyLogoDataUrl?: string
  hrSignatureDataUrl?: string
  // Structure & Timings
  departments: string[]
  shiftStart: string
  shiftEnd: string
  workWeek: 'Mon–Fri' | 'Mon–Sat'
  graceMinutes: number
  timezone: string
  payCycleDay: string
  invitedEmails: Array<{ email: string; role: UserRole }>
  completedAt: string
}

export function loadCompanySetup(): CompanySetupConfig | null {
  try {
    const raw = localStorage.getItem(SETUP_KEY)
    if (raw) return JSON.parse(raw) as CompanySetupConfig
  } catch {
    // ignore
  }
  return null
}

export function saveCompanySetup(config: CompanySetupConfig): void {
  try {
    localStorage.setItem(SETUP_KEY, JSON.stringify(config))
  } catch {
    // ignore
  }
}

// Deterministic lightweight hash for client-side prototype (not for production passwords)
function hashDemoSecret(secret: string): string {
  let h = 2166136261
  const salted = `ofc360:${secret}`
  for (let i = 0; i < salted.length; i++) {
    h ^= salted.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `demo_${(h >>> 0).toString(16)}`
}

export function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

function getSeedUsers(): AuthUser[] {
  return []
}

export function loadUsers(): AuthUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AuthUser[]
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch {
    // ignore storage errors
  }
  const seeded = getSeedUsers()
  saveUsers(seeded)
  return seeded
}

function saveUsers(users: AuthUser[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch {
    // ignore
  }
}

export function loadSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) return JSON.parse(raw) as AuthSession
  } catch {
    // ignore
  }
  return null
}

function saveSession(session: AuthSession | null): void {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // ignore
  }
}

export function registerAccount(
  name: string,
  email: string,
  password: string,
  phone?: string,
  companyName?: string
): { ok: true; user: AuthUser; otp: string } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase()
  const users = loadUsers()
  if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return { ok: false, error: 'An account with this email already exists.' }
  }
  const otp = generateOtp()
  const user: AuthUser = {
    id: `USR-${Date.now().toString().slice(-5)}`,
    name: name.trim(),
    email: cleanEmail,
    phone: phone?.trim() || undefined,
    companyName: companyName?.trim() || undefined,
    passwordHash: hashDemoSecret(password),
    role: 'hr-admin',
    verified: false,
    pendingOtp: otp,
    createdAt: new Date().toISOString().slice(0, 10),
  }
  saveUsers([user, ...users])
  return { ok: true, user, otp }
}

export function verifyAccountEmail(
  email: string,
  otpInput: string
): { ok: true; session: AuthSession } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase()
  const users = loadUsers()
  const target = users.find((u) => u.email.toLowerCase() === cleanEmail)
  if (!target) return { ok: false, error: 'Account not found.' }
  if (target.pendingOtp !== otpInput.trim()) {
    return { ok: false, error: 'Invalid 6-digit verification code.' }
  }
  const updated = users.map((u) =>
    u.id === target.id ? { ...u, verified: true, pendingOtp: undefined } : u
  )
  saveUsers(updated)
  const session: AuthSession = {
    userId: target.id,
    name: target.name,
    email: target.email,
    phone: target.phone,
    companyName: target.companyName,
    role: target.role,
    verified: true,
    loggedInAt: new Date().toISOString(),
  }
  saveSession(session)
  return { ok: true, session }
}

export function resendEmailOtp(
  email: string
): { ok: true; otp: string } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase()
  const users = loadUsers()
  const target = users.find((u) => u.email.toLowerCase() === cleanEmail)
  if (!target) return { ok: false, error: 'No account found with that email.' }
  const otp = generateOtp()
  saveUsers(users.map((u) => (u.id === target.id ? { ...u, pendingOtp: otp } : u)))
  return { ok: true, otp }
}

export function loginWithPassword(
  email: string,
  password: string
):
  | { ok: true; session: AuthSession }
  | { ok: false; needsVerification: true; otp: string; email: string }
  | { ok: false; needsVerification?: false; error: string } {
  const cleanEmail = email.trim().toLowerCase()
  const users = loadUsers()
  const target = users.find((u) => u.email.toLowerCase() === cleanEmail)
  if (!target || target.passwordHash !== hashDemoSecret(password)) {
    return { ok: false, error: 'Incorrect email or password.' }
  }
  if (!target.verified) {
    const otp = target.pendingOtp ?? generateOtp()
    saveUsers(users.map((u) => (u.id === target.id ? { ...u, pendingOtp: otp } : u)))
    return { ok: false, needsVerification: true, otp, email: target.email }
  }
  const session: AuthSession = {
    userId: target.id,
    name: target.name,
    email: target.email,
    phone: target.phone,
    companyName: target.companyName,
    role: target.role,
    verified: true,
    loggedInAt: new Date().toISOString(),
  }
  saveSession(session)
  return { ok: true, session }
}

export function requestPasswordReset(
  email: string
): { ok: true; otp: string } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase()
  const users = loadUsers()
  const target = users.find((u) => u.email.toLowerCase() === cleanEmail)
  if (!target) return { ok: false, error: 'No account found with that email.' }
  const otp = generateOtp()
  saveUsers(users.map((u) => (u.id === target.id ? { ...u, pendingOtp: otp } : u)))
  return { ok: true, otp }
}

export function resetPasswordWithOtp(
  email: string,
  otpInput: string,
  newPassword: string
): { ok: true } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase()
  const users = loadUsers()
  const target = users.find((u) => u.email.toLowerCase() === cleanEmail)
  if (!target) return { ok: false, error: 'Account not found.' }
  if (target.pendingOtp !== otpInput.trim()) {
    return { ok: false, error: 'Invalid 6-digit reset code.' }
  }
  saveUsers(
    users.map((u) =>
      u.id === target.id
        ? { ...u, passwordHash: hashDemoSecret(newPassword), pendingOtp: undefined, verified: true }
        : u
    )
  )
  return { ok: true }
}

export function clearSession(): void {
  saveSession(null)
}
