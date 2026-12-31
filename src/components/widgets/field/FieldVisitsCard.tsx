import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { FieldVisitsTabId } from '../../../types/hrms'
import ClaimsFollowUpsTab from './ClaimsFollowUpsTab'
import ClientsTab from './ClientsTab'
import FieldAnalyticsTab from './FieldAnalyticsTab'
import MyVisitsTab from './MyVisitsTab'
import RouteLogTab from './RouteLogTab'

const TABS: Array<{ id: FieldVisitsTabId; label: string }> = [
  { id: 'visits', label: 'Check-In & My Visits' },
  { id: 'clients', label: 'Client Directory' },
  { id: 'route', label: 'Route Log (Shift-Only)' },
  { id: 'claims', label: 'Claims & Follow-Ups' },
  { id: 'analytics', label: 'Analytics' },
]

interface FieldVisitsCardProps {
  initialTab?: FieldVisitsTabId
  onRunPrompt?: (prompt: string) => void
}

export default function FieldVisitsCard({
  initialTab = 'visits',
  onRunPrompt,
}: FieldVisitsCardProps) {
  const { fieldVisits } = useHarchiq()
  const [activeTab, setActiveTab] = useState<FieldVisitsTabId>(initialTab)

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="border-b border-[#EDEDED] px-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
              Field Sales / Client Visit Tracker
            </h3>
            <p className="text-[12px] text-[#6E6E6E]">
              Explicit shift-hours check-ins only · No continuous background GPS tracking
            </p>
          </div>
          <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[11px] font-medium text-[#404040]">
            {fieldVisits.length} visits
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
        {activeTab === 'visits' && <MyVisitsTab />}
        {activeTab === 'clients' && <ClientsTab />}
        {activeTab === 'route' && <RouteLogTab />}
        {activeTab === 'claims' && <ClaimsFollowUpsTab onRunPrompt={onRunPrompt} />}
        {activeTab === 'analytics' && <FieldAnalyticsTab />}
      </div>
    </div>
  )
}
