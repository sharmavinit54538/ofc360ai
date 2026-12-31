import type { GovernanceTabId } from '../../../types/hrms'
import CultureHandbookTab from './CultureHandbookTab'
import GrievanceEthicsTab from './GrievanceEthicsTab'
import PoliciesTrainingTab from './PoliciesTrainingTab'
import PoshIcTab from './PoshIcTab'
import SurveysAuditTab from './SurveysAuditTab'

interface GovernanceSuiteCardProps {
  initialTab?: GovernanceTabId
  onRunPrompt: (prompt: string) => void
}

export default function GovernanceSuiteCard({
  initialTab = 'culture',
  onRunPrompt,
}: GovernanceSuiteCardProps) {
  const tab: GovernanceTabId = initialTab

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      {tab === 'culture' ? (
        <CultureHandbookTab onRunPrompt={onRunPrompt} />
      ) : tab === 'policies' ? (
        <PoliciesTrainingTab />
      ) : tab === 'posh' ? (
        <PoshIcTab />
      ) : tab === 'grievance' ? (
        <GrievanceEthicsTab />
      ) : (
        <SurveysAuditTab />
      )}
    </div>
  )
}
