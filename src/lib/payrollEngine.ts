import type {
  Employee,
  EmployeeBankInfo,
  PayrollInput,
  PayrollLineItem,
  PayrollRun,
  PayrollValidationIssue,
  ReimbursementClaim,
  SalaryStructure,
  StatutoryRuleConfig,
  TaxDeclaration,
} from '../types/hrms'

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatINRCompact(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `₹${Math.round(amount / 1000)}K`
  return formatINR(amount)
}

export function maskSensitiveValue(value: string | undefined, keepLast = 4): string {
  if (!value) return 'Missing'
  if (value.length <= keepLast) return value
  return `${'•'.repeat(Math.min(6, value.length - keepLast))}${value.slice(-keepLast)}`
}

const ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
]
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function twoDigits(n: number): string {
  if (n < 20) return ONES[n]
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${ONES[n % 10]}` : ''}`
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100)
  const r = n % 100
  return `${h ? `${ONES[h]} Hundred${r ? ' ' : ''}` : ''}${r ? twoDigits(r) : ''}`
}

export function amountToIndianWords(amount: number): string {
  const num = Math.max(0, Math.round(amount))
  if (num === 0) return 'Rupees Zero Only'
  const crore = Math.floor(num / 10000000)
  const lakh = Math.floor((num % 10000000) / 100000)
  const thousand = Math.floor((num % 100000) / 1000)
  const rest = num % 1000
  const parts: string[] = []
  if (crore) parts.push(`${threeDigits(crore)} Crore`)
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`)
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`)
  if (rest) parts.push(threeDigits(rest))
  return `Rupees ${parts.join(' ')} Only`
}

export function computeSalaryBreakdown(
  employee: Employee,
  structure: SalaryStructure,
  runId: string,
  lopDays: number,
  inputs: PayrollInput[],
  claims: ReimbursementClaim[],
  taxDecl: TaxDeclaration | undefined,
  rules: StatutoryRuleConfig,
  holdMap: Record<string, string> = {}
): PayrollLineItem {
  const baseDays = rules.workingDaysBasis === 'Fixed 30' ? 30 : 31
  const paidDays = Math.max(0, baseDays - lopDays)
  const factor = paidDays / baseDays
  const monthlyCtc = Math.round(employee.annualCtc / 12)

  const earnings: Record<string, number> = {}
  const deductions: Record<string, number> = {}
  const employerContributions: Record<string, number> = {}

  let basic = Math.round(monthlyCtc * 0.45)
  const basicComp = structure.components.find((c) => c.name.toLowerCase().includes('basic'))
  if (basicComp) {
    basic = Math.round(monthlyCtc * (basicComp.value / 100))
  }

  let runningEarnings = 0
  for (const comp of structure.components.filter((c) => c.kind === 'earning')) {
    if (comp.mode === 'Balancing Residual') continue
    let amt = 0
    if (comp.mode === '% of CTC') amt = Math.round(monthlyCtc * (comp.value / 100))
    else if (comp.mode === '% of Basic') amt = Math.round(basic * (comp.value / 100))
    else amt = comp.value
    const prorated = Math.round(amt * factor)
    earnings[comp.name] = prorated
    runningEarnings += prorated
  }
  const residual = structure.components.find((c) => c.mode === 'Balancing Residual')
  if (residual) {
    const rem = Math.max(0, Math.round(monthlyCtc * factor) - runningEarnings)
    earnings[residual.name] = rem
    runningEarnings += rem
  }

  // Variable inputs (approved only)
  const approvedInputs = inputs.filter((i) => i.employeeId === employee.id && i.status === 'Approved')
  let variableAdditions = 0
  let variableDeductions = 0
  for (const inp of approvedInputs) {
    if (inp.type === 'Deduction' || inp.type === 'LOP Adj') {
      variableDeductions += inp.amount
      deductions[inp.type] = (deductions[inp.type] ?? 0) + inp.amount
    } else {
      variableAdditions += inp.amount
      earnings[inp.type] = (earnings[inp.type] ?? 0) + inp.amount
    }
  }

  // Approved reimbursements
  const approvedClaims = claims.filter(
    (c) => c.employeeId === employee.id && (c.status === 'Approved' || c.status === 'Included in Payroll')
  )
  const reimbursementTotal = approvedClaims.reduce((s, c) => s + c.amountINR, 0)

  // Statutory indicative calculations
  const epfWage = rules.epfWageCapEnabled
    ? Math.min(basic, rules.epfCapAmountINR)
    : basic
  const epfEmp = Math.round(epfWage * (rules.epfRatePct / 100))
  deductions['EPF Employee'] = epfEmp
  employerContributions['Employer EPF'] = epfEmp

  if (runningEarnings <= rules.esiThresholdINR) {
    const esi = Math.round(runningEarnings * (rules.esiRatePct / 100))
    deductions['ESI Employee'] = esi
    employerContributions['Employer ESI'] = Math.round(runningEarnings * 0.0325)
  }

  deductions['Professional Tax'] = rules.ptMonthlyINR

  // Indicative TDS estimate (respecting regime & declarations)
  const taxableAnnual = Math.max(
    0,
    employee.annualCtc -
      (taxDecl?.regime === 'Old Regime'
        ? Math.min(150000, taxDecl.section80C) +
          Math.min(50000, taxDecl.section80D) +
          Math.min(240000, taxDecl.hraRent) +
          Math.min(50000, taxDecl.nps) +
          50000
        : 75000)
  )
  const annualTaxEst =
    taxableAnnual <= 1200000
      ? 0
      : Math.round((taxableAnnual - 1200000) * 0.12)
  const tdsMonthly = Math.round(annualTaxEst / 12)
  deductions['TDS Estimate'] = tdsMonthly

  const grossPay = runningEarnings + variableAdditions + reimbursementTotal
  const totalDeductions = Object.values(deductions).reduce((a, b) => a + b, 0)
  let netPay = grossPay - totalDeductions
  if (rules.roundingMode === 'Nearest ₹10') {
    netPay = Math.round(netPay / 10) * 10
  }

  const previousNetPay = Math.round(
    monthlyCtc - epfEmp - rules.ptMonthlyINR - tdsMonthly
  )
  const variancePct =
    previousNetPay > 0
      ? Number((((netPay - previousNetPay) / previousNetPay) * 100).toFixed(1))
      : 0

  const holdReason = holdMap[employee.id]

  return {
    employeeId: employee.id,
    runId,
    earnings,
    deductions,
    employerContributions,
    lopDays,
    paidDays,
    variableTotal: variableAdditions - variableDeductions,
    reimbursementTotal,
    grossPay,
    totalDeductions,
    netPay,
    previousNetPay,
    variancePct,
    paymentStatus: holdReason ? 'On Hold' : 'Ready',
    paymentMode: 'Bank Transfer / NEFT',
    holdReason,
  }
}

export function validatePayrollRun(
  run: PayrollRun,
  employees: Employee[],
  lineItems: PayrollLineItem[],
  bankMap: Record<string, EmployeeBankInfo>,
  inputs: PayrollInput[],
  claims: ReimbursementClaim[]
): PayrollValidationIssue[] {
  const issues: PayrollValidationIssue[] = []
  const includedEmps = employees.filter((e) => run.selectedEmployeeIds.includes(e.id))

  for (const emp of includedEmps) {
    const bank = bankMap[emp.id]
    if (!bank?.bankAccount) {
      issues.push({
        id: `VAL-BNK-${emp.id}`,
        runId: run.id,
        employeeId: emp.id,
        severity: 'Blocking',
        category: 'Missing Bank',
        message: `${emp.name} (${emp.id}) is missing bank account details for disbursement.`,
        resolved: false,
      })
    }
    if (!bank?.pan) {
      issues.push({
        id: `VAL-PAN-${emp.id}`,
        runId: run.id,
        employeeId: emp.id,
        severity: 'Blocking',
        category: 'Missing PAN',
        message: `${emp.name} (${emp.id}) is missing PAN required for TDS working sheet.`,
        resolved: false,
      })
    }
    const line = lineItems.find((l) => l.employeeId === emp.id)
    if (line && line.netPay <= 0) {
      issues.push({
        id: `VAL-NEG-${emp.id}`,
        runId: run.id,
        employeeId: emp.id,
        severity: 'Blocking',
        category: 'Zero/Negative Net',
        message: `${emp.name} has non-positive Net Pay (${formatINR(line.netPay)}).`,
        resolved: false,
      })
    }
    if (line && Math.abs(line.variancePct) >= 20) {
      issues.push({
        id: `VAL-VAR-${emp.id}`,
        runId: run.id,
        employeeId: emp.id,
        severity: 'Warning',
        category: 'High Variance',
        message: `${emp.name} has ${line.variancePct > 0 ? '+' : ''}${line.variancePct}% Net Pay variance vs last month.`,
        resolved: false,
      })
    }
  }

  const pendingInp = inputs.filter((i) => i.status === 'Pending')
  if (pendingInp.length > 0) {
    issues.push({
      id: `VAL-INP-${run.id}`,
      runId: run.id,
      severity: 'Warning',
      category: 'Unapproved Input',
      message: `${pendingInp.length} variable input(s) are still pending approval and excluded from Net Pay.`,
      resolved: false,
    })
  }

  const pendingClaims = claims.filter((c) => c.status === 'Pending Manager' || c.status === 'Pending HR')
  if (pendingClaims.length > 0) {
    issues.push({
      id: `VAL-CLM-${run.id}`,
      runId: run.id,
      severity: 'Warning',
      category: 'Pending Reimbursement',
      message: `${pendingClaims.length} reimbursement claim(s) await approval before cutoff.`,
      resolved: false,
    })
  }

  return issues
}

function csvSafe(val: unknown): string {
  const s = String(val ?? '')
  const clean = /^[=+\-@]/.test(s) ? `'${s}` : s
  return `"${clean.replace(/"/g, '""')}"`
}

export function safeExportPayrollCsv(
  filename: string,
  headers: string[],
  rows: Array<Record<string, unknown>>
): void {
  const head = headers.map(csvSafe).join(',')
  const body = rows.map((r) => headers.map((h) => csvSafe(r[h])).join(',')).join('\n')
  const blob = new Blob([`${head}\n${body}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
