import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { AnalyticsFilters } from '../../../lib/analyticsEngine'
import type { AnalyticsTabId } from '../../../types/hrms'
import AiAnalyticsCenterTab from './AiAnalyticsCenterTab'
import AttendancePayrollTab from './AttendancePayrollTab'
import PredictiveInsightsTab from './PredictiveInsightsTab'
import RecruitmentAnalyticsTab from './RecruitmentAnalyticsTab'
import ReportsBuilderTab from './ReportsBuilderTab'

interface AnalyticsSuiteCardProps {
  initialTab?: AnalyticsTabId
  initialQuery?: string
  onRunPrompt: (prompt: string) => void
}

export default function AnalyticsSuiteCard({
  initialTab = 'ai-center',
  initialQuery,
  onRunPrompt,
}: AnalyticsSuiteCardProps) {
  const { role } = useHarchiq()

  const tabs: { id: AnalyticsTabId; label: string }[] = [
    { id: 'ai-center', label: 'AI Center' },
    { id: 'attendance-payroll', label: 'Attendance & Payroll' },
    ...(role !== 'it-admin' ? [{ id: 'recruitment' as AnalyticsTabId, label: 'Recruitment' }] : []),
    { id: 'predictive', label: 'Predictive' },
    { id: 'reports', label: 'Reports Builder' },
  ]

  const [tab, setTab] = useState<AnalyticsTabId>(
    tabs.some((t) => t.id === initialTab) ? initialTab : 'ai-center'
  )
  const [filters] = useState<AnalyticsFilters>({
    dateRange: '6M',
    branch: 'All',
    department: 'All',
  })

  return (
    <div className="animate-harchiq-rise w-full">
      {tab === 'ai-center' && (
        <AiAnalyticsCenterTab
          initialQuery={initialQuery}
          onOpenReports={() => setTab('reports')}
        />
      )}
      {tab === 'attendance-payroll' && (
        <AttendancePayrollTab filters={filters} onRunPrompt={onRunPrompt} />
      )}
      {tab === 'recruitment' && <RecruitmentAnalyticsTab />}
      {tab === 'predictive' && <PredictiveInsightsTab onRunPrompt={onRunPrompt} />}
      {tab === 'reports' && <ReportsBuilderTab />}
    </div>
  )
}
