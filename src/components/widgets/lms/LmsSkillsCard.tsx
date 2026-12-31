import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { LmsTabId } from '../../../types/hrms'
import CatalogLearningTab from './CatalogLearningTab'
import CertificationsTab from './CertificationsTab'
import LearningBudgetTab from './LearningBudgetTab'
import LearningPathsTab from './LearningPathsTab'
import SkillMatrixTab from './SkillMatrixTab'

const TABS: Array<{ id: LmsTabId; label: string }> = [
  { id: 'catalog', label: 'Catalog & My Learning' },
  { id: 'skills', label: 'Skill Matrix' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'paths', label: 'Learning Paths' },
  { id: 'budget', label: 'Budget & Analytics' },
]

interface LmsSkillsCardProps {
  initialTab?: LmsTabId
  onRunPrompt?: (prompt: string) => void
}

export default function LmsSkillsCard({
  initialTab = 'catalog',
  onRunPrompt,
}: LmsSkillsCardProps) {
  const { lmsCourses } = useHarchiq()
  const [activeTab, setActiveTab] = useState<LmsTabId>(initialTab)

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="border-b border-[#EDEDED] px-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
              LMS & Skill Matrix
            </h3>
            <p className="text-[12px] text-[#6E6E6E]">
              Upskilling courses · Skill-gap heatmap · Certifications & learning stipend
            </p>
          </div>
          <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[11px] font-medium text-[#404040]">
            {lmsCourses.length} courses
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
        {activeTab === 'catalog' && <CatalogLearningTab onRunPrompt={onRunPrompt} />}
        {activeTab === 'skills' && (
          <SkillMatrixTab onAssignCourse={() => setActiveTab('catalog')} />
        )}
        {activeTab === 'certifications' && <CertificationsTab />}
        {activeTab === 'paths' && <LearningPathsTab />}
        {activeTab === 'budget' && <LearningBudgetTab />}
      </div>
    </div>
  )
}
