import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { WorkplaceBookingTabId } from '../../../types/hrms'
import BookSpaceTab from './BookSpaceTab'
import FloorTimelineTab from './FloorTimelineTab'
import MyBookingsTab from './MyBookingsTab'
import ResourcesAdminTab from './ResourcesAdminTab'

const TABS: Array<{ id: WorkplaceBookingTabId; label: string }> = [
  { id: 'book', label: 'Book Space' },
  { id: 'my-bookings', label: 'My Bookings' },
  { id: 'timeline', label: 'Floor Grid / Timeline' },
  { id: 'admin', label: 'Admin & Resources' },
]

interface WorkplaceBookingCardProps {
  initialTab?: WorkplaceBookingTabId
}

export default function WorkplaceBookingCard({
  initialTab = 'book',
}: WorkplaceBookingCardProps) {
  const { workplaceResources } = useHarchiq()
  const [activeTab, setActiveTab] = useState<WorkplaceBookingTabId>(initialTab)

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="border-b border-[#EDEDED] px-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <div>
            <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
              Room, Desk & Parking Booking
            </h3>
            <p className="text-[12px] text-[#6E6E6E]">
              Live overlap detection · Recurring weekly slots · EV parking & .ics invites
            </p>
          </div>
          <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[11px] font-medium text-[#404040]">
            {workplaceResources.length} spaces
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
        {activeTab === 'book' && <BookSpaceTab />}
        {activeTab === 'my-bookings' && <MyBookingsTab />}
        {activeTab === 'timeline' && <FloorTimelineTab />}
        {activeTab === 'admin' && <ResourcesAdminTab />}
      </div>
    </div>
  )
}
