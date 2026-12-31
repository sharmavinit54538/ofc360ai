import {
  ArrowLeftRight,
  CalendarClock,
  CheckSquare,
  LayoutGrid,
  SlidersHorizontal,
} from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { ShiftTabId } from '../../../types/hrms'
import AccessRestrictedCard from '../AccessRestrictedCard'
import MyScheduleTab from './MyScheduleTab'
import RosterGridTab from './RosterGridTab'
import ShiftApprovalsTab from './ShiftApprovalsTab'
import ShiftRulesTab from './ShiftRulesTab'
import ShiftSwapsTab from './ShiftSwapsTab'

interface ShiftTimesheetCardProps {
  initialTab?: ShiftTabId
}

const TABS: { id: ShiftTabId; label: string; icon: typeof CalendarClock }[] = [
  { id: 'my-schedule', label: 'My Schedule & Timesheet', icon: CalendarClock },
  { id: 'roster', label: 'Roster Grid', icon: LayoutGrid },
  { id: 'swaps', label: 'Shift Swaps', icon: ArrowLeftRight },
  { id: 'approvals', label: 'Approvals', icon: CheckSquare },
  { id: 'rules', label: 'Shift Rules', icon: SlidersHorizontal },
]

export default function ShiftTimesheetCard({ initialTab = 'my-schedule' }: ShiftTimesheetCardProps) {
  const { role, shiftSwaps, weeklyTimesheets } = useHarchiq()
  const [tab, setTab] = useState<ShiftTabId>(initialTab)

  const pendingApprovals =
    weeklyTimesheets.filter((t) => t.status === 'Submitted').length +
    shiftSwaps.filter((s) => s.status === 'Pending Manager').length

  const isRestricted =
    (tab === 'roster' || tab === 'approvals') && (role === 'employee' || role === 'it-admin')

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEDED] px-4 pt-3.5 pb-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
            Shifts, Roster &amp; Timesheets
          </h3>
          <p className="text-[11px] text-[#6E6E6E]">
            Schedule · Break Logs · Conflict Checks · Billable Timesheets · Shift Swaps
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
              {t.id === 'approvals' && pendingApprovals > 0 && (
                <span className="rounded-full bg-[#FFFBEB] px-1.5 text-[10px] font-semibold text-[#B45309]">
                  {pendingApprovals}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {isRestricted ? (
        <div className="p-4">
          <AccessRestrictedCard
            feature="Team Roster & Timesheet Approvals"
            requiredRoles={['manager', 'hr-admin', 'executive']}
          />
        </div>
      ) : tab === 'my-schedule' ? (
        <MyScheduleTab />
      ) : tab === 'roster' ? (
        <RosterGridTab />
      ) : tab === 'swaps' ? (
        <ShiftSwapsTab />
      ) : tab === 'approvals' ? (
        <ShiftApprovalsTab />
      ) : (
        <ShiftRulesTab />
      )}
    </div>
  )
}
