import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  MailCheck,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import BrandLogoMark from '../branding/BrandLogoMark'
import {
  loginWithPassword,
  registerAccount,
  requestPasswordReset,
  resendEmailOtp,
  resetPasswordWithOtp,
  verifyAccountEmail,
  type AuthSession,
} from '../../lib/authStore'

export type AuthMode =
  | 'login'
  | 'register'
  | 'verify-email'
  | 'forgot-password'
  | 'reset-password'

interface AuthFlowPageProps {
  initialMode?: AuthMode
  onAuthenticated: (session: AuthSession) => void
  onModeChange?: (mode: AuthMode) => void
}

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  if (!pw) return { label: '', score: 0, color: '#E5E5E5' }
  let score = 0
  if (pw.length >= 8) score += 1
  if (/[A-Z]/.test(pw)) score += 1
  if (/[0-9]/.test(pw)) score += 1
  if (/[^A-Za-z0-9]/.test(pw)) score += 1
  if (score <= 1) return { label: 'Weak', score: 25, color: '#DC2626' }
  if (score === 2) return { label: 'Fair', score: 50, color: '#D97706' }
  if (score === 3) return { label: 'Good', score: 75, color: '#1A63DB' }
  return { label: 'Strong', score: 100, color: '#15803D' }
}

export default function AuthFlowPage({
  initialMode = 'login',
  onAuthenticated,
  onModeChange,
}: AuthFlowPageProps) {
  const [mode, setModeState] = useState<AuthMode>(initialMode)
  const setMode = (next: AuthMode) => {
    setModeState(next)
    onModeChange?.(next)
  }
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = useState(0)

  useEffect(() => {
    setModeState(initialMode)
  }, [initialMode])

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setTimeout(() => setResendCooldown((v) => v - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendCooldown])

  const resetMessages = () => {
    setError(null)
    setSuccess(null)
  }

  const strength = getPasswordStrength(password)

  const handleLogin = (e: FormEvent) => {
    e.preventDefault()
    resetMessages()
    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }
    const res = loginWithPassword(email, password)
    if (res.ok) {
      onAuthenticated(res.session)
      return
    }
    if (res.needsVerification) {
      setDemoOtpHint(res.otp)
      setResendCooldown(30)
      setMode('verify-email')
      setSuccess('Please verify your email first. We generated a 6-digit code.')
      return
    }
    setError(res.error)
  }

  const handleRegister = (e: FormEvent) => {
    e.preventDefault()
    resetMessages()
    if (name.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (companyName.trim().length < 2) {
      setError('Please enter your company name.')
      return
    }
    if (!/^[+\d\s-]{10,15}$/.test(phone.trim())) {
      setError('Please enter a valid phone number.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid work email address.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    const res = registerAccount(name, email, password, phone, companyName)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setDemoOtpHint(res.otp)
    setResendCooldown(30)
    setOtp('')
    setMode('verify-email')
    setSuccess('Account created! Enter the 6-digit code to verify your email.')
  }

  const handleVerifyEmail = (e: FormEvent) => {
    e.preventDefault()
    resetMessages()
    const res = verifyAccountEmail(email, otp)
    if (!res.ok) {
      setError(res.error)
      return
    }
    onAuthenticated(res.session)
  }

  const handleResendOtp = () => {
    resetMessages()
    const res = resendEmailOtp(email)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setDemoOtpHint(res.otp)
    setResendCooldown(30)
    setSuccess('A fresh 6-digit verification code has been generated.')
  }

  const handleForgotSubmit = (e: FormEvent) => {
    e.preventDefault()
    resetMessages()
    if (!email.trim()) {
      setError('Please enter your registered email address.')
      return
    }
    const res = requestPasswordReset(email)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setDemoOtpHint(res.otp)
    setResendCooldown(30)
    setOtp('')
    setPassword('')
    setConfirmPassword('')
    setMode('reset-password')
    setSuccess('Reset code generated! Enter it below with your new password.')
  }

  const handleResetSubmit = (e: FormEvent) => {
    e.preventDefault()
    resetMessages()
    if (password.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    const res = resetPasswordWithOtp(email, otp, password)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setMode('login')
    setOtp('')
    setDemoOtpHint(null)
    setSuccess('Password updated! You can now sign in with your new password.')
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#FFFFFF] px-4 py-10 text-[#0D0D0D]">
      <div
        className={`w-full animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-[0_6px_30px_rgba(0,0,0,0.05)] sm:p-7 ${
          mode === 'register'
            ? 'max-w-[600px]'
            : mode === 'verify-email'
            ? 'max-w-[420px]'
            : 'max-w-[400px]'
        }`}
      >
        {/* Brand */}
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogoMark size={38} />
          <h1
            className={`mt-3 font-semibold tracking-[-0.02em] text-[#0D0D0D] ${
              mode === 'verify-email' ? 'text-[28px]' : 'text-[21px]'
            }`}
          >
            {mode === 'login' && 'Welcome back'}
            {mode === 'register' && 'Create your account'}
            {mode === 'verify-email' && 'Check your inbox'}
            {mode === 'forgot-password' && 'Reset your password'}
            {mode === 'reset-password' && 'Set a new password'}
          </h1>
          <p className="mt-1.5 text-[14px] leading-relaxed text-[#6E6E6E]">
            {mode === 'login' && 'Sign in to continue to Ofc360 workspace'}
            {mode === 'register' && 'Get started with Ask Ofc360 HRMS'}
            {mode === 'verify-email' && (
              <>
                Enter the verification code we just sent to{' '}
                <span className="font-medium text-[#0D0D0D]">{email || 'your email'}</span>
              </>
            )}
            {mode === 'forgot-password' && 'Enter your email and we’ll send a reset code'}
            {mode === 'reset-password' && 'Enter the 6-digit code and choose a strong password'}
          </p>
        </div>

        {/* Alerts (skip loud green banner on verify-email for pure ChatGPT look) */}
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-[12.5px] text-[#B91C1C]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && mode !== 'verify-email' && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2.5 text-[12.5px] text-[#15803D]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Demo OTP Hint (only for reset-password; verify-email uses tiny subtle pill below) */}
        {demoOtpHint && mode === 'reset-password' && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-[12px] text-[#1D4ED8]">
            <span className="inline-flex items-center gap-1.5">
              <MailCheck className="h-4 w-4 shrink-0" />
              Demo OTP code:
            </span>
            <span className="font-mono text-[14px] font-bold tracking-widest">
              {demoOtpHint}
            </span>
          </div>
        )}

        {/* LOGIN */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} noValidate autoComplete="off" className="space-y-3.5">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                Work Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@ofc360.com"
                autoComplete="off"
                className="ofc-pill-input min-h-[44px] w-full px-4 text-base outline-none sm:text-sm"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[12px] font-medium text-[#404040]">Password</label>
                <button
                  type="button"
                  onClick={() => {
                    resetMessages()
                    setMode('forgot-password')
                  }}
                  className="text-[11.5px] font-medium text-[#1A63DB] hover:underline"
                >
                  Forgot password
                </button>
              </div>
              <div className="ofc-pill-input flex min-h-[44px] items-center px-4">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="new-password"
                  className="min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="ml-2 p-1 text-[#6E6E6E] hover:text-[#0D0D0D]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex justify-center pt-1">
              <button
                type="submit"
                className="min-h-[42px] rounded-full bg-[#1A63DB] px-8 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
              >
                Sign In
              </button>
            </div>

            <div className="pt-1 text-center text-[12.5px] text-[#6E6E6E]">
              Don’t have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  resetMessages()
                  setMode('register')
                }}
                className="font-medium text-[#1A63DB] hover:underline"
              >
                Create account
              </button>
            </div>
          </form>
        )}

        {/* REGISTER */}
        {mode === 'register' && (
          <form onSubmit={handleRegister} noValidate autoComplete="off" className="space-y-4">
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  autoComplete="off"
                  className="ofc-pill-input min-h-[44px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Company Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ofc360 Technologies"
                  autoComplete="off"
                  className="ofc-pill-input min-h-[44px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  autoComplete="off"
                  className="ofc-pill-input min-h-[44px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Work Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="off"
                  className="ofc-pill-input min-h-[44px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Password
                </label>
                <div className="ofc-pill-input flex min-h-[44px] items-center px-4">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    className="min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="ml-2 p-1 text-[#6E6E6E] hover:text-[#0D0D0D]"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {password && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-[#EDEDED]">
                      <div
                        className="h-full transition-all"
                        style={{ width: `${strength.score}%`, backgroundColor: strength.color }}
                      />
                    </div>
                    <span className="text-[11px] font-medium" style={{ color: strength.color }}>
                      {strength.label}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  autoComplete="new-password"
                  className="ofc-pill-input min-h-[44px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
            </div>

            <div className="flex justify-center pt-1">
              <button
                type="submit"
                className="min-h-[42px] rounded-full bg-[#1A63DB] px-8 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
              >
                Create Account
              </button>
            </div>

            <div className="pt-1 text-center text-[12.5px] text-[#6E6E6E]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  resetMessages()
                  setMode('login')
                }}
                className="font-medium text-[#1A63DB] hover:underline"
              >
                Sign in
              </button>
            </div>
          </form>
        )}

        {/* VERIFY EMAIL — Crisp ChatGPT-style Rounded-Square 6-Box OTP */}
        {mode === 'verify-email' && (
          <form onSubmit={handleVerifyEmail} noValidate autoComplete="off" className="space-y-5">
            <div className="flex items-center justify-center gap-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <input
                  key={idx}
                  id={`otp-box-${idx}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  autoComplete="off"
                  value={otp[idx] ?? ''}
                  onChange={(e) => {
                    const digit = e.target.value.replace(/\D/g, '').slice(-1)
                    const chars = otp.padEnd(6, ' ').split('')
                    chars[idx] = digit || ' '
                    const nextOtp = chars.join('').replace(/ /g, '')
                    setOtp(nextOtp)
                    if (digit && idx < 5) {
                      document.getElementById(`otp-box-${idx + 1}`)?.focus()
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
                      document.getElementById(`otp-box-${idx - 1}`)?.focus()
                    }
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
                    if (pasted) {
                      e.preventDefault()
                      setOtp(pasted)
                      document.getElementById(`otp-box-${Math.min(5, pasted.length - 1)}`)?.focus()
                    }
                  }}
                  className={`h-[52px] w-11 rounded-xl border border-[#D4D4D4] bg-white text-center font-mono text-[20px] font-semibold text-[#0D0D0D] outline-none transition-colors duration-200 hover:border-[#D2E3FC] hover:bg-[#E8F0FE] focus:border-[#1A63DB] focus:bg-[#E8F0FE] sm:w-12 ${
                    idx === 2 ? 'mr-1.5' : ''
                  }`}
                />
              ))}
            </div>

            {demoOtpHint && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setOtp(demoOtpHint)}
                  className="text-[12px] text-[#6E6E6E] transition-colors hover:text-[#1A63DB]"
                >
                  Code:{' '}
                  <span className="font-mono font-semibold tracking-wider text-[#0D0D0D]">
                    {demoOtpHint}
                  </span>{' '}
                  (tap to fill)
                </button>
              </div>
            )}

            <div className="flex justify-center pt-1">
              <button
                type="submit"
                disabled={otp.length !== 6}
                className="min-h-[42px] rounded-full bg-[#1A63DB] px-10 text-[13.5px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-35"
              >
                Continue
              </button>
            </div>

            <div className="flex flex-col items-center gap-1.5 pt-1 text-[13px]">
              <button
                type="button"
                disabled={resendCooldown > 0}
                onClick={handleResendOtp}
                className="font-medium text-[#1A63DB] hover:underline disabled:text-[#8E8E8E]"
              >
                {resendCooldown > 0 ? `Resend email in ${resendCooldown}s` : 'Resend email'}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetMessages()
                  setMode('login')
                }}
                className="text-[12.5px] text-[#6E6E6E] hover:text-[#0D0D0D]"
              >
                Go back
              </button>
            </div>
          </form>
        )}

        {/* FORGOT PASSWORD */}
        {mode === 'forgot-password' && (
          <form onSubmit={handleForgotSubmit} noValidate autoComplete="off" className="space-y-4">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                Registered Work Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@ofc360.com"
                autoComplete="off"
                className="ofc-pill-input min-h-[44px] w-full px-4 text-base outline-none sm:text-sm"
              />
            </div>

            <div className="flex justify-center pt-1">
              <button
                type="submit"
                className="min-h-[42px] rounded-full bg-[#1A63DB] px-8 text-[13px] font-medium text-white"
              >
                Send Reset Code
              </button>
            </div>

            <div className="text-center text-[12.5px] text-[#6E6E6E]">
              Remembered your password?{' '}
              <button
                type="button"
                onClick={() => {
                  resetMessages()
                  setMode('login')
                }}
                className="font-medium text-[#1A63DB] hover:underline"
              >
                Sign in
              </button>
            </div>
          </form>
        )}

        {/* RESET PASSWORD */}
        {mode === 'reset-password' && (
          <form onSubmit={handleResetSubmit} noValidate autoComplete="off" className="space-y-3.5">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                6-Digit Reset Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                autoComplete="off"
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="ofc-pill-input min-h-[46px] w-full px-4 text-center font-mono text-[18px] tracking-[0.35em] outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                className="ofc-pill-input min-h-[44px] w-full px-4 text-base outline-none sm:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                className="ofc-pill-input min-h-[44px] w-full px-4 text-base outline-none sm:text-sm"
              />
            </div>

            <div className="flex justify-center pt-1">
              <button
                type="submit"
                disabled={otp.length !== 6}
                className="min-h-[42px] rounded-full bg-[#1A63DB] px-8 text-[13px] font-medium text-white disabled:opacity-40"
              >
                Update Password
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
