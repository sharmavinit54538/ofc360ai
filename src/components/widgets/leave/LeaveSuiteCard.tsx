import { useHarchiq } from '../../../data/harchiqStore'
import type { LeaveSuiteTabId } from '../../../types/hrms'
import AccessRestrictedCard from '../AccessRestrictedCard'
import ApprovalsTab from './ApprovalsTab'
import BalancesAccrualTab from './BalancesAccrualTab'
import MyLeaveTab from './MyLeaveTab'
import PoliciesHolidaysTab from './PoliciesHolidaysTab'
import TeamCalendarTab from './TeamCalendarTab'

interface LeaveSuiteCardProps {
  initialTab?: LeaveSuiteTabId
}

export default function LeaveSuiteCard({ initialTab = 'my-leave' }: LeaveSuiteCardProps) {
  const { role } = useHarchiq()
  const tab: LeaveSuiteTabId = initialTab

  const approvalsRestricted = tab === 'approvals' && (role === 'employee' || role === 'it-admin')

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      {approvalsRestricted ? (
        <div className="p-4">
          <AccessRestrictedCard
            feature="Leave Approvals Queue"
            requiredRoles={['manager', 'hr-admin', 'executive']}
          />
        </div>
      ) : tab === 'my-leave' ? (
        <MyLeaveTab />
      ) : tab === 'calendar' ? (
        <TeamCalendarTab />
      ) : tab === 'approvals' ? (
        <ApprovalsTab />
      ) : tab === 'balances' ? (
        <BalancesAccrualTab />
      ) : (
        <PoliciesHolidaysTab />
      )}
    </div>
  )
}
