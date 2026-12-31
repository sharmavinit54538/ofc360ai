import {
  ClipboardCheck,
  MessageSquareHeart,
  Scale,
  Target,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { PerformanceTabId } from '../../../types/hrms'
import AccessRestrictedCard from '../AccessRestrictedCard'
import AppraisalsTab from './AppraisalsTab'
import CalibrationPipTab from './CalibrationPipTab'
import FeedbackPraiseTab from './FeedbackPraiseTab'
import GoalsOkrsTab from './GoalsOkrsTab'
import OneOnOnesTab from './OneOnOnesTab'

interface PerformanceSuiteCardProps {
  initialTab?: PerformanceTabId
  initialScope?: 'my' | 'team' | 'department' | 'company'
  preselectedEmployeeId?: string
  onRunPrompt: (prompt: string) => void
}

const TABS: { id: PerformanceTabId; label: string; icon: typeof Target }[] = [
  { id: 'goals', label: 'Goals & OKRs', icon: Target },
  { id: 'appraisals', label: 'Appraisals', icon: ClipboardCheck },
  { id: 'feedback', label: '360° & Praise', icon: MessageSquareHeart },
  { id: 'one-on-ones', label: '1:1s & Check-ins', icon: Users },
  { id: 'calibration', label: 'Calibration & PIP', icon: Scale },
]

export default function PerformanceSuiteCard({
  initialTab = 'goals',
  initialScope,
  preselectedEmployeeId,
  onRunPrompt,
}: PerformanceSuiteCardProps) {
  const { role, objectives, performanceReviews, kudosPosts } = useHarchiq()
  const [tab, setTab] = useState<PerformanceTabId>(initialTab)

  const q4Objs = objectives.filter((o) => o.cycleId === 'CYC-2026-Q4').length
  const pendingRevs = performanceReviews.filter(
    (r) => r.cycleId === 'CYC-2026-Q4' && r.status !== 'Finalized & Shared'
  ).length

  const isCalibrationRestricted = tab === 'calibration' && (role === 'employee' || role === 'it-admin')

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEDED] px-4 pt-3.5 pb-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
            Performance Management
          </h3>
          <p className="text-[11px] text-[#6E6E6E]">
            {q4Objs} Q4 OKRs · {pendingRevs} reviews in progress · {kudosPosts.length} kudos shared
          </p>
        </div>
        <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[10.5px] font-medium capitalize text-[#525252]">
          {role.replace('-', ' ')}
        </span>
      </div>

      {/* 5 Clean Underline Tabs */}
      <div className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-[#EDEDED] px-4 whitespace-nowrap">
        {TABS.map((t) => {
          const Icon = t.icon
          const active = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-[12px] font-medium transition-colors ${
                active
                  ? 'border-[#1A63DB] text-[#0D0D0D]'
                  : 'border-transparent text-[#6E6E6E] hover:text-[#0D0D0D]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={1.85} />
              <span>{t.label}</span>
            </button>
          )
        })}
      </div>

      {isCalibrationRestricted ? (
        <div className="p-4">
          <AccessRestrictedCard
            feature="Calibration, 9-Box Grid & Org PIPs"
            requiredRoles={['hr-admin', 'executive', 'manager']}
          />
        </div>
      ) : tab === 'goals' ? (
        <GoalsOkrsTab initialScope={initialScope} />
      ) : tab === 'appraisals' ? (
        <AppraisalsTab onRunPrompt={onRunPrompt} />
      ) : tab === 'feedback' ? (
        <FeedbackPraiseTab
          preselectedEmployeeId={preselectedEmployeeId}
          onRunPrompt={onRunPrompt}
        />
      ) : tab === 'one-on-ones' ? (
        <OneOnOnesTab />
      ) : (
        <CalibrationPipTab onRunPrompt={onRunPrompt} />
      )}
    </div>
  )
}
