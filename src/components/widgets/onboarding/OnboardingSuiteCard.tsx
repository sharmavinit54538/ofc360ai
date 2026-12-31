import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { OnboardingTabId } from '../../../types/hrms'
import ActiveJourneysTab from './ActiveJourneysTab'
import BgvTab from './BgvTab'
import ChecklistTab from './ChecklistTab'
import OnboardingTemplatesTab from './OnboardingTemplatesTab'
import PreBoardingPortalTab from './PreBoardingPortalTab'

const TABS: Array<{ id: OnboardingTabId; label: string }> = [
  { id: 'journeys', label: 'Active Journeys' },
  { id: 'portal', label: 'Pre-Boarding Portal' },
  { id: 'checklists', label: 'Checklists (Day 1–90)' },
  { id: 'bgv', label: 'BGV & Verification' },
  { id: 'templates', label: 'Templates' },
]

interface OnboardingSuiteCardProps {
  initialTab?: OnboardingTabId
  onRunPrompt?: (prompt: string) => void
}

export default function OnboardingSuiteCard({
  initialTab = 'journeys',
  onRunPrompt,
}: OnboardingSuiteCardProps) {
  const { onboardingJourneys } = useHarchiq()
  const [activeTab, setActiveTab] = useState<OnboardingTabId>(initialTab)
  const [selectedJourneyId, setSelectedJourneyId] = useState<string | undefined>(
    onboardingJourneys[0]?.id
  )

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="border-b border-[#EDEDED] px-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
              Onboarding & Pre-Boarding Journey
            </h3>
            <p className="text-[12px] text-[#6E6E6E]">
              Pre-boarding through Day 90 · Synced with Assets, IT Access, Docs & Governance
            </p>
          </div>
          <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[11px] font-medium text-[#404040]">
            {onboardingJourneys.length} active
          </span>
        </div>

        <div className="no-scrollbar flex gap-5 overflow-x-auto whitespace-nowrap">
          {TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 pb-2.5 text-[12.5px] font-medium transition-colors ${
                  active
                    ? 'border-[#1A63DB] text-[#0D0D0D]'
                    : 'border-transparent text-[#6E6E6E] hover:text-[#0D0D0D]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="p-4">
        {activeTab === 'journeys' && (
          <ActiveJourneysTab
            onSelectJourney={(id) => {
              setSelectedJourneyId(id)
              setActiveTab('checklists')
            }}
          />
        )}
        {activeTab === 'portal' && <PreBoardingPortalTab />}
        {activeTab === 'checklists' && (
          <ChecklistTab selectedJourneyId={selectedJourneyId} onRunPrompt={onRunPrompt} />
        )}
        {activeTab === 'bgv' && <BgvTab />}
        {activeTab === 'templates' && <OnboardingTemplatesTab />}
      </div>
    </div>
  )
}
