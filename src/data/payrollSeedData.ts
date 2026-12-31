import type {
  EmployeeBankInfo,
  FinalSettlement,
  PayrollRun,
  ReimbursementClaim,
  SalaryRevision,
  SalaryStructure,
  StatutoryRuleConfig,
  TaxDeclaration,
} from '../types/hrms'

export const INITIAL_SALARY_STRUCTURES: SalaryStructure[] = []

export const INITIAL_STATUTORY_RULES: StatutoryRuleConfig = {
  epfRatePct: 12,
  epfWageCapEnabled: true,
  epfCapAmountINR: 15000,
  esiRatePct: 0.75,
  esiThresholdINR: 21000,
  ptMonthlyINR: 200,
  ptStateLabel: '',
  workingDaysBasis: 'Calendar Days',
  roundingMode: 'Nearest ₹1',
}

export const INITIAL_EMPLOYEE_BANK_INFO: Record<string, EmployeeBankInfo> = {}

export const INITIAL_PAYROLL_RUNS: PayrollRun[] = []

export const INITIAL_REIMBURSEMENTS: ReimbursementClaim[] = []

export const INITIAL_SALARY_REVISIONS: SalaryRevision[] = []

export const INITIAL_FINAL_SETTLEMENTS: FinalSettlement[] = []

export const INITIAL_TAX_DECLARATIONS: TaxDeclaration[] = []
