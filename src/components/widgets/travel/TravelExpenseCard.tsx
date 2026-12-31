import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { TravelTabId } from '../../../types/hrms'
import AdvancesSettlementTab from './AdvancesSettlementTab'
import MyTripsTab from './MyTripsTab'
import TravelAnalyticsTab from './TravelAnalyticsTab'
import TravelApprovalsTab from './TravelApprovalsTab'
import TravelPoliciesTab from './TravelPoliciesTab'

const TABS: Array<{ id: TravelTabId; label: string }> = [
  { id: 'my-trips', label: 'My Trips & Claims' },
  { id: 'approvals', label: 'Approvals' },
  { id: 'advances', label: 'Advances & Settlement' },
  { id: 'policies', label: 'Policies & Per-Diem' },
  { id: 'analytics', label: 'Analytics' },
]

interface TravelExpenseCardProps {
  initialTab?: TravelTabId
  onRunPrompt?: (prompt: string) => void
}

export default function TravelExpenseCard({
  initialTab = 'my-trips',
  onRunPrompt,
}: TravelExpenseCardProps) {
  const { travelTrips } = useHarchiq()
  const [activeTab, setActiveTab] = useState<TravelTabId>(initialTab)

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="border-b border-[#EDEDED] px-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
              Travel & Advance Expense Desk
            </h3>
            <p className="text-[12px] text-[#6E6E6E]">
              Multi-leg trips · Mileage calculator · Advance reconciliation & Payroll #12 sync
            </p>
          </div>
          <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[11px] font-medium text-[#404040]">
            {travelTrips.length} trips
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
        {activeTab === 'my-trips' && <MyTripsTab />}
        {activeTab === 'approvals' && <TravelApprovalsTab />}
        {activeTab === 'advances' && <AdvancesSettlementTab onRunPrompt={onRunPrompt} />}
        {activeTab === 'policies' && <TravelPoliciesTab />}
        {activeTab === 'analytics' && <TravelAnalyticsTab />}
      </div>
    </div>
  )
}
