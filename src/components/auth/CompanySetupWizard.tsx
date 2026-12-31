import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Clock,
  PenTool,
  Plus,
  Stamp,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react'
import { useRef, useState } from 'react'
import {
  saveCompanySetup,
  type AuthSession,
  type CompanySetupConfig,
} from '../../lib/authStore'
import BrandLogoMark from '../branding/BrandLogoMark'

const DEFAULT_DEPARTMENTS = [
  'Engineering',
  'Product & Design',
  'People & HR',
  'Finance & Legal',
  'Sales & Growth',
  'Operations',
]

const TEAM_SIZES = ['1–15', '16–50', '51–200', '200+']
const INDUSTRIES = [
  'SaaS / Technology',
  'E-Commerce',
  'Fintech',
  'Healthcare',
  'Services',
  'Manufacturing',
  'Other',
]

interface CompanySetupWizardProps {
  session: AuthSession
  onComplete: (config: CompanySetupConfig) => void
}

export default function CompanySetupWizard({
  session,
  onComplete,
}: CompanySetupWizardProps) {
  const [step, setStep] = useState(1)

  // Step 1: Full Company Info
  const [companyName, setCompanyName] = useState(session.companyName || 'Ofc360 Technologies')
  const [legalEntityName, setLegalEntityName] = useState(
    session.companyName ? `${session.companyName} Pvt Ltd` : 'Ofc360 Technologies Pvt Ltd'
  )
  const [industry, setIndustry] = useState('SaaS / Technology')
  const [teamSize, setTeamSize] = useState('16–50')
  const [website, setWebsite] = useState('')
  const [companyEmail, setCompanyEmail] = useState(session.email || '')
  const [companyPhone, setCompanyPhone] = useState(session.phone || '')
  const [hqCity, setHqCity] = useState('Jaipur, Rajasthan')
  const [officeAddress, setOfficeAddress] = useState('')
  const [gstin, setGstin] = useState('')
  const [cin, setCin] = useState('')

  // Step 2: HR Admin Info + Stamp/Seal + E-Signature + Departments
  const [hrName, setHrName] = useState(session.name || '')
  const [hrEmail, setHrEmail] = useState(session.email || '')
  const [hrPhone, setHrPhone] = useState(session.phone || '')
  const [hrDesignation, setHrDesignation] = useState('Head of People & HR')
  const [companyStampDataUrl, setCompanyStampDataUrl] = useState<string | undefined>(undefined)
  const [companyLogoDataUrl, setCompanyLogoDataUrl] = useState<string | undefined>(undefined)
  const [hrSignatureDataUrl, setHrSignatureDataUrl] = useState<string | undefined>(undefined)
  const [departments, setDepartments] = useState<string[]>([
    'Engineering',
    'Product & Design',
    'People & HR',
    'Sales & Growth',
  ])
  const [customDept, setCustomDept] = useState('')

  const stampInputRef = useRef<HTMLInputElement | null>(null)
  const logoInputRef = useRef<HTMLInputElement | null>(null)
  const signInputRef = useRef<HTMLInputElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawingRef = useRef(false)

  // Step 3: Timings & Pay Cycle
  const [shiftStart, setShiftStart] = useState('09:30')
  const [shiftEnd, setShiftEnd] = useState('18:30')
  const [workWeek, setWorkWeek] = useState<'Mon–Fri' | 'Mon–Sat'>('Mon–Fri')
  const [graceMinutes, setGraceMinutes] = useState(15)
  const [timezone, setTimezone] = useState('Asia/Kolkata (IST)')
  const [payCycleDay, setPayCycleDay] = useState('Last working day of month')

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const file = e.target.files?.[0]
    if (!file || file.size > 1024 * 1024) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
        setter(reader.result)
      }
    }
    reader.readAsDataURL(file)
  }

  // Canvas E-Signature Handlers
  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    isDrawingRef.current = true
    const pt = getPoint(e)
    ctx.beginPath()
    ctx.moveTo(pt.x, pt.y)
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#0D0D0D'
  }

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const pt = getPoint(e)
    ctx.lineTo(pt.x, pt.y)
    ctx.stroke()
  }

  const endDraw = () => {
    if (!isDrawingRef.current) return
    isDrawingRef.current = false
    const canvas = canvasRef.current
    if (canvas) {
      setHrSignatureDataUrl(canvas.toDataURL('image/png'))
    }
  }

  const clearSignature = () => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
    setHrSignatureDataUrl(undefined)
  }

  const toggleDept = (dept: string) => {
    setDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    )
  }

  const handleAddCustomDept = () => {
    const clean = customDept.trim()
    if (!clean || departments.includes(clean)) return
    setDepartments((prev) => [...prev, clean])
    setCustomDept('')
  }

  const handleFinish = () => {
    const config: CompanySetupConfig = {
      companyName: companyName.trim() || 'Ofc360 Workspace',
      legalEntityName: legalEntityName.trim() || companyName.trim(),
      industry,
      teamSize,
      website: website.trim(),
      companyEmail: companyEmail.trim(),
      companyPhone: companyPhone.trim(),
      hqCity: hqCity.trim() || 'Jaipur, Rajasthan',
      officeAddress: officeAddress.trim(),
      gstin: gstin.trim() || undefined,
      cin: cin.trim() || undefined,
      hrName: hrName.trim() || session.name,
      hrEmail: hrEmail.trim() || session.email,
      hrPhone: hrPhone.trim(),
      hrDesignation: hrDesignation.trim() || 'HR Admin',
      companyStampDataUrl,
      companyLogoDataUrl,
      hrSignatureDataUrl,
      departments: departments.length > 0 ? departments : DEFAULT_DEPARTMENTS.slice(0, 4),
      shiftStart,
      shiftEnd,
      workWeek,
      graceMinutes,
      timezone,
      payCycleDay,
      invitedEmails: [],
      completedAt: new Date().toISOString(),
    }
    saveCompanySetup(config)
    onComplete(config)
  }

  const progressPct = (step / 4) * 100

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#FFFFFF] px-4 py-8 text-[#0D0D0D]">
      <div className="w-full max-w-[680px] animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-[0_6px_30px_rgba(0,0,0,0.05)] sm:p-7">
        {/* Top Bar */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BrandLogoMark size={28} />
            <span className="text-[14px] font-semibold text-[#0D0D0D]">
              Company & HR Setup
            </span>
          </div>
          <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[11px] font-medium text-[#6E6E6E]">
            Step {step} of 4
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-[#EDEDED]">
          <div
            className="h-full rounded-full bg-[#1A63DB] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Step 1: Full Company Info */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1A63DB]">
                <Building2 className="h-3.5 w-3.5" />
                Company Information
              </div>
              <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Enter complete company details
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Company / Brand Name
                </label>
                <input
                  type="text"
                  value={companyName}
                  autoComplete="off"
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Legal Entity Name
                </label>
                <input
                  type="text"
                  value={legalEntityName}
                  autoComplete="off"
                  onChange={(e) => setLegalEntityName(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Industry
                </label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                >
                  {INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Official Website
                </label>
                <input
                  type="text"
                  value={website}
                  autoComplete="off"
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://company.com"
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Official Company Email
                </label>
                <input
                  type="email"
                  value={companyEmail}
                  autoComplete="off"
                  onChange={(e) => setCompanyEmail(e.target.value)}
                  placeholder="hello@company.com"
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Company Phone
                </label>
                <input
                  type="tel"
                  value={companyPhone}
                  autoComplete="off"
                  onChange={(e) => setCompanyPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  HQ City & State
                </label>
                <input
                  type="text"
                  value={hqCity}
                  autoComplete="off"
                  onChange={(e) => setHqCity(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Registered Office Address
                </label>
                <input
                  type="text"
                  value={officeAddress}
                  autoComplete="off"
                  onChange={(e) => setOfficeAddress(e.target.value)}
                  placeholder="Building, Street, PIN code"
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  GSTIN (Optional)
                </label>
                <input
                  type="text"
                  value={gstin}
                  autoComplete="off"
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="08ABCDE1234F1Z5"
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  CIN (Optional)
                </label>
                <input
                  type="text"
                  value={cin}
                  autoComplete="off"
                  onChange={(e) => setCin(e.target.value.toUpperCase())}
                  placeholder="U72900RJ2026PTC..."
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-medium text-[#404040]">
                Team Size
              </label>
              <div className="grid grid-cols-4 gap-2">
                {TEAM_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setTeamSize(sz)}
                    className={`min-h-[38px] rounded-full border text-[12.5px] font-medium transition-colors ${
                      teamSize === sz
                        ? 'border-[#1A63DB] bg-[#EFF6FF] text-[#1A63DB]'
                        : 'border-[#E5E5E5] bg-white text-[#404040] hover:border-[#171717]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: HR Admin Details + Stamp/Seal + E-Signature + Departments */}
        {step === 2 && (
          <div className="space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1A63DB]">
                <UserCheck className="h-3.5 w-3.5" />
                HR Admin, Stamp, Logo & E-Signature
              </div>
              <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Your HR profile, stamp, logo & signature
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  HR Admin Full Name
                </label>
                <input
                  type="text"
                  value={hrName}
                  autoComplete="off"
                  onChange={(e) => setHrName(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Designation
                </label>
                <input
                  type="text"
                  value={hrDesignation}
                  autoComplete="off"
                  onChange={(e) => setHrDesignation(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  HR Work Email
                </label>
                <input
                  type="email"
                  value={hrEmail}
                  autoComplete="off"
                  onChange={(e) => setHrEmail(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  HR Phone Number
                </label>
                <input
                  type="tel"
                  value={hrPhone}
                  autoComplete="off"
                  onChange={(e) => setHrPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
            </div>

            {/* Company Stamp + Company Seal + HR E-Signature (3 separate boxes) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {/* Company Stamp */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0D0D0D]">
                    <Stamp className="h-3.5 w-3.5 text-[#1A63DB]" />
                    Company Stamp
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-[#6E6E6E]">
                    Round/rubber stamp (≤1MB)
                  </p>
                  <div className="mt-2 flex h-[86px] items-center justify-center rounded-xl border border-dashed border-[#D4D4D4] bg-white">
                    {companyStampDataUrl ? (
                      <img
                        src={companyStampDataUrl}
                        alt="Company Stamp"
                        className="max-h-[76px] max-w-[120px] object-contain"
                      />
                    ) : (
                      <span className="text-[11px] text-[#9CA3AF]">No stamp</span>
                    )}
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-1.5">
                  <input
                    ref={stampInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleImageUpload(e, setCompanyStampDataUrl)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => stampInputRef.current?.click()}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 text-[11px] font-medium text-[#0D0D0D] hover:border-[#1A63DB]"
                  >
                    <Upload className="h-3 w-3" />
                    Upload
                  </button>
                  {companyStampDataUrl && (
                    <button
                      type="button"
                      onClick={() => setCompanyStampDataUrl(undefined)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                      aria-label="Remove stamp"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* Company Logo */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0D0D0D]">
                    <Building2 className="h-3.5 w-3.5 text-[#1A63DB]" />
                    Company Logo
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-[#6E6E6E]">
                    Brand logo PNG/JPG (≤1MB)
                  </p>
                  <div className="mt-2 flex h-[86px] items-center justify-center rounded-xl border border-dashed border-[#D4D4D4] bg-white">
                    {companyLogoDataUrl ? (
                      <img
                        src={companyLogoDataUrl}
                        alt="Company Logo"
                        className="max-h-[76px] max-w-[120px] object-contain"
                      />
                    ) : (
                      <span className="text-[11px] text-[#9CA3AF]">No logo</span>
                    )}
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-1.5">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleImageUpload(e, setCompanyLogoDataUrl)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2.5 text-[11px] font-medium text-[#0D0D0D] hover:border-[#1A63DB]"
                  >
                    <Upload className="h-3 w-3" />
                    Upload
                  </button>
                  {companyLogoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setCompanyLogoDataUrl(undefined)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                      aria-label="Remove logo"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              {/* HR E-Signature */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0D0D0D]">
                    <PenTool className="h-3.5 w-3.5 text-[#1A63DB]" />
                    HR E-Signature
                  </div>
                  <p className="mt-0.5 text-[10.5px] text-[#6E6E6E]">
                    Draw or upload sign
                  </p>
                  <div className="mt-2 overflow-hidden rounded-xl border border-dashed border-[#D4D4D4] bg-white">
                    {hrSignatureDataUrl && !isDrawingRef.current ? (
                      <div className="relative flex h-[86px] items-center justify-center">
                        <img
                          src={hrSignatureDataUrl}
                          alt="HR Signature"
                          className="max-h-[76px] max-w-full object-contain"
                        />
                      </div>
                    ) : (
                      <canvas
                        ref={canvasRef}
                        width={220}
                        height={86}
                        onPointerDown={startDraw}
                        onPointerMove={moveDraw}
                        onPointerUp={endDraw}
                        onPointerLeave={endDraw}
                        className="h-[86px] w-full cursor-crosshair touch-none"
                      />
                    )}
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-1.5">
                  <input
                    ref={signInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => handleImageUpload(e, setHrSignatureDataUrl)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => signInputRef.current?.click()}
                    className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-2 text-[11px] font-medium text-[#0D0D0D] hover:border-[#1A63DB]"
                  >
                    <Upload className="h-3 w-3" />
                    Upload
                  </button>
                  <button
                    type="button"
                    onClick={clearSignature}
                    className="inline-flex min-h-[34px] items-center justify-center rounded-full border border-[#E5E5E5] bg-white px-2.5 text-[11px] font-medium text-[#6E6E6E] hover:text-[#B91C1C]"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>

            {/* Departments */}
            <div>
              <div className="mb-2 text-[12px] font-medium text-[#404040]">Departments</div>
              <div className="flex flex-wrap gap-2">
                {Array.from(new Set([...DEFAULT_DEPARTMENTS, ...departments])).map((dept) => {
                  const selected = departments.includes(dept)
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => toggleDept(dept)}
                      className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors ${
                        selected
                          ? 'border-[#1A63DB] bg-[#EFF6FF] text-[#1A63DB]'
                          : 'border-[#E5E5E5] bg-white text-[#404040] hover:border-[#171717]'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                      {dept}
                    </button>
                  )
                })}
              </div>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={customDept}
                  autoComplete="off"
                  onChange={(e) => setCustomDept(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddCustomDept()
                    }
                  }}
                  placeholder="Add custom department..."
                  className="ofc-pill-input min-h-[38px] flex-1 px-4 text-base outline-none sm:text-sm"
                />
                <button
                  type="button"
                  onClick={handleAddCustomDept}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-4 text-[12px] font-medium text-[#0D0D0D]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Timings & Pay Cycle */}
        {step === 3 && (
          <div className="space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1A63DB]">
                <Clock className="h-3.5 w-3.5" />
                Work Hours & Payroll Cycle
              </div>
              <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Office timings & pay schedule
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Shift Start
                </label>
                <input
                  type="time"
                  value={shiftStart}
                  onChange={(e) => setShiftStart(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Shift End
                </label>
                <input
                  type="time"
                  value={shiftEnd}
                  onChange={(e) => setShiftEnd(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Working Week
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Mon–Fri', 'Mon–Sat'] as const).map((wk) => (
                    <button
                      key={wk}
                      type="button"
                      onClick={() => setWorkWeek(wk)}
                      className={`min-h-[40px] rounded-full border text-[12.5px] font-medium ${
                        workWeek === wk
                          ? 'border-[#1A63DB] bg-[#EFF6FF] text-[#1A63DB]'
                          : 'border-[#E5E5E5] bg-white text-[#404040]'
                      }`}
                    >
                      {wk}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Grace Period (minutes)
                </label>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={graceMinutes}
                  onChange={(e) => setGraceMinutes(Math.max(0, Number(e.target.value) || 0))}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Time Zone
                </label>
                <input
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[12px] font-medium text-[#404040]">
                  Salary Pay Date
                </label>
                <select
                  value={payCycleDay}
                  onChange={(e) => setPayCycleDay(e.target.value)}
                  className="ofc-pill-input min-h-[42px] w-full px-4 text-base outline-none sm:text-sm"
                >
                  <option>Last working day of month</option>
                  <option>1st of next month</option>
                  <option>5th of next month</option>
                  <option>7th of next month</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Full Review Summary */}
        {step === 4 && (
          <div className="space-y-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1A63DB]">
                <Check className="h-3.5 w-3.5" />
                Review Setup
              </div>
              <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Confirm company & HR details
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] p-3.5 text-[12px]">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6E6E6E]">
                  Company Info
                </div>
                <div className="font-semibold text-[#0D0D0D]">{companyName}</div>
                <div className="text-[#404040]">{legalEntityName}</div>
                <div className="mt-1 text-[#6E6E6E]">
                  {industry} · {teamSize} employees
                </div>
                <div className="text-[#6E6E6E]">{hqCity}</div>
                {officeAddress && <div className="text-[#6E6E6E]">{officeAddress}</div>}
                {companyEmail && <div className="text-[#6E6E6E]">{companyEmail}</div>}
                {companyPhone && <div className="text-[#6E6E6E]">{companyPhone}</div>}
                {(gstin || cin) && (
                  <div className="mt-1 text-[11px] text-[#6E6E6E]">
                    {gstin && `GSTIN: ${gstin}`} {cin && `· CIN: ${cin}`}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] p-3.5 text-[12px]">
                <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#6E6E6E]">
                  HR Admin, Stamp & Schedule
                </div>
                <div className="font-semibold text-[#0D0D0D]">{hrName}</div>
                <div className="text-[#404040]">{hrDesignation}</div>
                <div className="text-[#6E6E6E]">{hrEmail}</div>
                <div className="mt-1 text-[#6E6E6E]">
                  {shiftStart}–{shiftEnd} · {workWeek} · {graceMinutes}m grace
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {companyStampDataUrl && (
                    <div className="rounded-lg border border-[#E5E5E5] bg-white p-1" title="Company Stamp">
                      <img src={companyStampDataUrl} alt="Stamp" className="h-9 object-contain" />
                    </div>
                  )}
                  {companyLogoDataUrl && (
                    <div className="rounded-lg border border-[#E5E5E5] bg-white p-1" title="Company Logo">
                      <img src={companyLogoDataUrl} alt="Logo" className="h-9 object-contain" />
                    </div>
                  )}
                  {hrSignatureDataUrl && (
                    <div className="rounded-lg border border-[#E5E5E5] bg-white p-1" title="HR Signature">
                      <img src={hrSignatureDataUrl} alt="Signature" className="h-9 object-contain" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="mt-6 flex items-center justify-between border-t border-[#EDEDED] pt-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-4 text-[12.5px] font-medium text-[#404040] hover:border-[#171717]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1A63DB] px-6 text-[13px] font-medium text-white hover:opacity-90"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1A63DB] px-6 text-[13px] font-medium text-white hover:opacity-90"
            >
              Launch Workspace
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
