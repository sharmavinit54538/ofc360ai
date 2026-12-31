import { useHarchiq } from '../../../data/harchiqStore'
import type { AssetTabId } from '../../../types/hrms'
import AnalyticsClearanceTab from './AnalyticsClearanceTab'
import InventoryTab from './InventoryTab'
import LicensesTab from './LicensesTab'
import MyAssetsTab from './MyAssetsTab'
import RepairsTab from './RepairsTab'
import RequestsTab from './RequestsTab'

interface AssetManagementCardProps {
  initialTab?: AssetTabId
  openAddModal?: boolean
  preselectedEmployeeId?: string
  onRunPrompt: (prompt: string) => void
}

export default function AssetManagementCard({
  initialTab,
  preselectedEmployeeId,
  onRunPrompt,
}: AssetManagementCardProps) {
  const { role } = useHarchiq()
  const tab: AssetTabId =
    initialTab ?? (role === 'employee' ? 'my-assets' : 'inventory')

  return (
    <div className="animate-harchiq-rise">
      {tab === 'my-assets' && <MyAssetsTab />}
      {tab === 'inventory' && (
        <InventoryTab preselectedEmployeeId={preselectedEmployeeId} onRunPrompt={onRunPrompt} />
      )}
      {tab === 'requests' && <RequestsTab />}
      {tab === 'repairs' && <RepairsTab />}
      {tab === 'licenses' && <LicensesTab />}
      {tab === 'analytics' && <AnalyticsClearanceTab />}
    </div>
  )
}
