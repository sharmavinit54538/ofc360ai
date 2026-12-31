import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { PayrollSuiteTabId } from '../../../types/hrms'
import ComplianceReportsTab from './ComplianceReportsTab'
import CompPeopleTab from './CompPeopleTab'
import InputsClaimsTab from './InputsClaimsTab'
import PayrollDashboardTab from './PayrollDashboardTab'
import RunCycleTab from './RunCycleTab'

interface PayrollSuiteCardProps {
  initialTab?: PayrollSuiteTabId
  initialSubTab?: string
  onRunPrompt: (prompt: string) => void
}

export default function PayrollSuiteCard({
  initialTab,
  initialSubTab,
  onRunPrompt,
}: PayrollSuiteCardProps) {
  const { role } = useHarchiq()
  const isFinanceAdmin = role === 'hr-admin' || role === 'executive'

  const tabs: { id: PayrollSuiteTabId; label: string }[] = [
    ...(isFinanceAdmin ? [{ id: 'overview' as PayrollSuiteTabId, label: 'Overview' }] : []),
    ...(isFinanceAdmin ? [{ id: 'run-cycle' as PayrollSuiteTabId, label: 'Run Cycle' }] : []),
    { id: 'inputs-claims', label: 'Inputs & Claims' },
    { id: 'comp-people', label: 'Comp & People' },
    ...(role !== 'it-admin' ? [{ id: 'compliance-reports' as PayrollSuiteTabId, label: 'Compliance & Reports' }] : []),
  ]

  const defaultTab =
    initialTab && tabs.some((t) => t.id === initialTab)
      ? initialTab
      : isFinanceAdmin
      ? 'overview'
      : 'comp-people'

  const [tab, setTab] = useState<PayrollSuiteTabId>(defaultTab)
  const [subTab, setSubTab] = useState<string | undefined>(initialSubTab)

  const handleJump = (nextTab: PayrollSuiteTabId, nextSub?: string) => {
    if (tabs.some((t) => t.id === nextTab)) {
      setTab(nextTab)
      setSubTab(nextSub)
    }
  }

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="border-b border-[#EDEDED] px-4 py-3">
        <h3 className="text-[14px] font-semibold text-[#0D0D0D]">Payroll Suite</h3>
        <p className="text-[11px] text-[#6E6E6E]">
          {isFinanceAdmin
            ? '14-module payroll operations, runs, statutory estimates & reports'
            : 'Self-service payslips, expense claims & tax declarations'}
        </p>
      </div>

      {/* 5 Calm Top Underline Tabs */}
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-[#EDEDED] bg-[#FAFAFA] px-3">
        {tabs.map((t) => {
          const active = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => { setTab(t.id); setSubTab(undefined) }}
              className={`relative shrink-0 whitespace-nowrap px-3 py-2.5 text-[12px] transition-colors ${
                active ? 'font-medium text-[#0D0D0D]' : 'text-[#6E6E6E] hover:text-[#0D0D0D]'
              }`}
            >
              {t.label}
              {active && <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#1A63DB]" />}
            </button>
          )
        })}
      </div>

      {tab === 'overview' && <PayrollDashboardTab onJump={handleJump} />}
      {tab === 'run-cycle' && <RunCycleTab initialSub={subTab} />}
      {tab === 'inputs-claims' && <InputsClaimsTab initialSub={subTab} />}
      {tab === 'comp-people' && <CompPeopleTab initialSub={subTab} />}
      {tab === 'compliance-reports' && (
        <ComplianceReportsTab
          initialSub={subTab}
          onOpenAnalyticsReports={() => onRunPrompt('report builder')}
        />
      )}
    </div>
  )
}
