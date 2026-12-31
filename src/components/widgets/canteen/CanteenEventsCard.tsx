import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { CanteenTabId } from '../../../types/hrms'
import DailyMealsTab from './DailyMealsTab'
import EventsRsvpTab from './EventsRsvpTab'
import MyPassesTab from './MyPassesTab'
import VendorBillingTab from './VendorBillingTab'

const TABS: Array<{ id: CanteenTabId; label: string }> = [
  { id: 'meals', label: 'Daily Meals' },
  { id: 'events', label: 'Office Events & RSVP' },
  { id: 'passes', label: 'My Passes' },
  { id: 'vendor', label: 'Vendor & Billing' },
]

interface CanteenEventsCardProps {
  initialTab?: CanteenTabId
  onRunPrompt?: (prompt: string) => void
}

export default function CanteenEventsCard({
  initialTab = 'meals',
  onRunPrompt,
}: CanteenEventsCardProps) {
  const { officeEvents } = useHarchiq()
  const [activeTab, setActiveTab] = useState<CanteenTabId>(initialTab)

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="border-b border-[#EDEDED] px-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
              Canteen, Meals & Event Passes
            </h3>
            <p className="text-[12px] text-[#6E6E6E]">
              Cutoff meal opt-in · Event RSVP & waitlist · Digital tokens & vendor headcount
            </p>
          </div>
          <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[11px] font-medium text-[#404040]">
            {officeEvents.length} events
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
        {activeTab === 'meals' && <DailyMealsTab />}
        {activeTab === 'events' && <EventsRsvpTab onRunPrompt={onRunPrompt} />}
        {activeTab === 'passes' && <MyPassesTab />}
        {activeTab === 'vendor' && <VendorBillingTab />}
      </div>
    </div>
  )
}
