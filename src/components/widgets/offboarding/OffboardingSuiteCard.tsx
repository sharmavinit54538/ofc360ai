import {
  ClipboardCheck,
  FileWarning,
  LogOut,
  MessageSquare,
  SlidersHorizontal,
} from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { OffboardingTabId } from '../../../types/hrms'
import AccessRestrictedCard from '../AccessRestrictedCard'
import ActiveExitsTab from './ActiveExitsTab'
import ClearancesKtTab from './ClearancesKtTab'
import ExitSurveyAlumniTab from './ExitSurveyAlumniTab'
import PoliciesTemplatesTab from './PoliciesTemplatesTab'
import ResignationsTab from './ResignationsTab'

interface OffboardingSuiteCardProps {
  initialTab?: OffboardingTabId
  onRunPrompt: (prompt: string) => void
}

const TABS: { id: OffboardingTabId; label: string; icon: typeof LogOut }[] = [
  { id: 'active', label: 'Active Exits', icon: LogOut },
  { id: 'resignations', label: 'Resignations & Requests', icon: FileWarning },
  { id: 'clearances', label: 'Clearances & KT', icon: ClipboardCheck },
  { id: 'survey', label: 'Exit Survey & Alumni', icon: MessageSquare },
  { id: 'policies', label: 'Policies & Templates', icon: SlidersHorizontal },
]

export default function OffboardingSuiteCard({
  initialTab = 'active',
  onRunPrompt,
}: OffboardingSuiteCardProps) {
  const { role, exitCases } = useHarchiq()
  const [tab, setTab] = useState<OffboardingTabId>(initialTab)
  const [selectedExitId, setSelectedExitId] = useState(exitCases[0]?.id ?? 'EX-2026-011')

  const activeCount = exitCases.filter((c) => !['Exited / Alumni', 'Withdrawn'].includes(c.status)).length
  const policiesRestricted = tab === 'policies' && role !== 'hr-admin' && role !== 'executive'

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEDED] px-4 pt-3.5 pb-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
            Offboarding & Exit Management
          </h3>
          <p className="text-[11px] text-[#6E6E6E]">
            {activeCount} active exits · Synced with Assets, IT, Payroll FnF & Documents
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

      {policiesRestricted ? (
        <div className="p-4">
          <AccessRestrictedCard
            feature="Offboarding Policies & Templates"
            requiredRoles={['hr-admin', 'executive']}
          />
        </div>
      ) : tab === 'active' ? (
        <ActiveExitsTab
          onManageExit={(id) => {
            setSelectedExitId(id)
            setTab('clearances')
          }}
        />
      ) : tab === 'resignations' ? (
        <ResignationsTab onRunPrompt={onRunPrompt} />
      ) : tab === 'clearances' ? (
        <ClearancesKtTab
          selectedExitId={selectedExitId}
          onSelectExitId={setSelectedExitId}
          onRunPrompt={onRunPrompt}
        />
      ) : tab === 'survey' ? (
        <ExitSurveyAlumniTab />
      ) : (
        <PoliciesTemplatesTab />
      )}
    </div>
  )
}
