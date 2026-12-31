import { AlertTriangle, Download } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { formatINR, safeExportPayrollCsv } from '../../../lib/payrollEngine'

export default function ComplianceReportsTab({
  initialSub,
  onOpenAnalyticsReports,
}: {
  initialSub?: string
  onOpenAnalyticsReports?: () => void
}) {
  const {
    role,
    currentUser,
    employees,
    statutoryRules,
    taxDeclarations,
    updateStatutoryRules,
    upsertTaxDeclaration,
    logSecurityEvent,
  } = useHarchiq()

  const [sub, setSub] = useState<'statutory' | 'reports'>(
    initialSub === 'reports' ? 'reports' : 'statutory'
  )

  const myDecl = taxDeclarations.find((t) => t.employeeId === currentUser.id) ?? {
    employeeId: currentUser.id,
    regime: 'New Regime' as const,
    section80C: 0,
    section80D: 0,
    hraRent: 0,
    nps: 0,
    status: 'Draft' as const,
  }

  const [regime, setRegime] = useState(myDecl.regime)
  const [sec80C, setSec80C] = useState(String(myDecl.section80C))
  const [savedMsg, setSavedMsg] = useState(false)

  const handleSaveDecl = (e: FormEvent) => {
    e.preventDefault()
    upsertTaxDeclaration({
      ...myDecl,
      regime,
      section80C: Number(sec80C) || 0,
      status: 'Submitted',
    })
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2500)
  }

  const exportReport = (name: string) => {
    safeExportPayrollCsv(
      `harchiq-${name.toLowerCase().replace(/\s+/g, '-')}.csv`,
      ['Employee ID', 'Name', 'Department', 'Annual CTC (INR)'],
      employees.map((e) => ({
        'Employee ID': e.id,
        Name: e.name,
        Department: e.department,
        'Annual CTC (INR)': e.annualCtc,
      }))
    )
    logSecurityEvent('Payroll Report Exported', `${name} working sheet downloaded.`)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="inline-flex rounded-full bg-[#F4F4F4] p-0.5">
        <button
          type="button"
          onClick={() => setSub('statutory')}
          className={`rounded-full px-3 py-1 text-[11px] font-medium ${
            sub === 'statutory' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
          }`}
        >
          #11 Statutory & TDS
        </button>
        {(role === 'hr-admin' || role === 'executive') && (
          <button
            type="button"
            onClick={() => setSub('reports')}
            className={`rounded-full px-3 py-1 text-[11px] font-medium ${
              sub === 'reports' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
            }`}
          >
            #8 Payroll Reports
          </button>
        )}
      </div>

      {sub === 'statutory' && (
        <div className="space-y-4">
          <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[11px] leading-relaxed text-[#92400E]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
            <span>
              <strong>Indicative Demo Calculation:</strong> Verify FY 2026–27 tax slabs, wage
              ceilings & state PT rules with your CA before live statutory filings.
            </span>
          </div>

          {/* Configurable Rules (HR Admin) */}
          {(role === 'hr-admin' || role === 'executive') && (
            <div className="rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-[12px]">
              <div className="font-semibold text-[#0D0D0D]">Configurable Statutory Rules</div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-[11px] text-[#6E6E6E]">EPF Rate (%)</label>
                  <input
                    type="number"
                    disabled={role !== 'hr-admin'}
                    value={statutoryRules.epfRatePct}
                    onChange={(e) => updateStatutoryRules({ epfRatePct: Number(e.target.value) || 12 })}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 tabular-nums text-base sm:text-[12px]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6E6E6E]">PT Monthly (₹ — {statutoryRules.ptStateLabel})</label>
                  <input
                    type="number"
                    disabled={role !== 'hr-admin'}
                    value={statutoryRules.ptMonthlyINR}
                    onChange={(e) => updateStatutoryRules({ ptMonthlyINR: Number(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 tabular-nums text-base sm:text-[12px]"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6E6E6E]">Working Days Basis</label>
                  <select
                    disabled={role !== 'hr-admin'}
                    value={statutoryRules.workingDaysBasis}
                    onChange={(e) => updateStatutoryRules({ workingDaysBasis: e.target.value as typeof statutoryRules.workingDaysBasis })}
                    className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
                  >
                    <option value="Calendar Days">Calendar Days</option>
                    <option value="Fixed 30">Fixed 30</option>
                    <option value="Working Days">Working Days</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* My Tax Regime & Declaration */}
          <form onSubmit={handleSaveDecl} className="rounded-2xl border border-[#E5E5E5] bg-white p-4 text-[12px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#0D0D0D]">My Tax Regime & Declaration</span>
              {savedMsg && <span className="text-[11px] font-medium text-[#15803D]">Submitted ✓</span>}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="text-[11px] text-[#6E6E6E]">Tax Regime</label>
                <select value={regime} onChange={(e) => setRegime(e.target.value as typeof regime)} className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
                  <option value="New Regime">New Regime</option>
                  <option value="Old Regime">Old Regime</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-[#6E6E6E]">Section 80C (₹)</label>
                <input type="number" disabled={regime === 'New Regime'} value={sec80C} onChange={(e) => setSec80C(e.target.value)} className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 tabular-nums disabled:opacity-50 text-base sm:text-[12px]" />
              </div>
              <div className="flex items-end">
                <button type="submit" className="min-h-[38px] w-full rounded-full bg-[#1A63DB] px-4 text-[12px] font-medium text-white hover:bg-[#1554BE]">
                  Save Declaration
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {sub === 'reports' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              'Monthly Salary Register',
              'Department Cost Summary',
              'Bank Payment Advice',
              'Statutory Working Sheet',
              'Variable Inputs Ledger',
              'Salary Revision History',
            ].map((title) => (
              <div key={title} className="flex items-center justify-between rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 text-[12px]">
                <div>
                  <div className="font-semibold text-[#0D0D0D]">{title}</div>
                  <div className="text-[10px] text-[#8E8E8E]">Working sheet · {formatINR(employees.reduce((s, e) => s + e.annualCtc, 0) / 12)}/mo est.</div>
                </div>
                <button type="button" onClick={() => exportReport(title)} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1 text-[11px] font-medium hover:bg-[#F4F4F4]">
                  <Download className="h-3 w-3" /> CSV
                </button>
              </div>
            ))}
          </div>

          {onOpenAnalyticsReports && (
            <button type="button" onClick={onOpenAnalyticsReports} className="text-[12px] font-medium text-[#1A63DB] hover:underline">
              Open in HR Reports Builder →
            </button>
          )}
        </div>
      )}
    </div>
  )
}
