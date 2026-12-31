import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { RecruitmentTabId } from '../../../types/hrms'
import AccessRestrictedCard from '../AccessRestrictedCard'
import CareersReferralsTab from './CareersReferralsTab'
import InterviewsTab from './InterviewsTab'
import JobsRequisitionsTab from './JobsRequisitionsTab'
import OffersHireTab from './OffersHireTab'
import PipelineAtsTab from './PipelineAtsTab'

interface RecruitmentSuiteCardProps {
  initialTab?: RecruitmentTabId
  openCreateInitially?: boolean
  onRunPrompt: (prompt: string) => void
}

export default function RecruitmentSuiteCard({
  initialTab,
  openCreateInitially = false,
  onRunPrompt,
}: RecruitmentSuiteCardProps) {
  const { role } = useHarchiq()

  const defaultTab: RecruitmentTabId =
    initialTab ?? (role === 'employee' || role === 'it-admin' ? 'careers' : 'jobs')

  const [tab, setTab] = useState<RecruitmentTabId>(defaultTab)
  const [reqFilter, setReqFilter] = useState<string>('All')
  const [preselectedCand, setPreselectedCand] = useState<string | undefined>(undefined)

  const isRestricted = (t: RecruitmentTabId): boolean => {
    if (role === 'employee' || role === 'it-admin') {
      return t === 'jobs' || t === 'pipeline' || t === 'offers'
    }
    return false
  }

  return (
    <div className="animate-harchiq-rise w-full">
      {isRestricted(tab) ? (
        <AccessRestrictedCard
          feature="Recruitment ATS Management"
          requiredRoles={['hr-admin', 'executive', 'manager']}
        />
      ) : tab === 'jobs' ? (
        <JobsRequisitionsTab
          openCreateInitially={openCreateInitially}
          onViewPipeline={(reqId) => {
            setReqFilter(reqId)
            setTab('pipeline')
          }}
          onRunPrompt={onRunPrompt}
        />
      ) : tab === 'pipeline' ? (
        <PipelineAtsTab
          initialReqFilter={reqFilter}
          openAddInitially={openCreateInitially}
          onScheduleInterview={(candId) => {
            setPreselectedCand(candId)
            setTab('interviews')
          }}
          onDraftOffer={(candId) => {
            setPreselectedCand(candId)
            setTab('offers')
          }}
        />
      ) : tab === 'interviews' ? (
        <InterviewsTab preselectedCandidateId={preselectedCand} />
      ) : tab === 'offers' ? (
        <OffersHireTab preselectedCandidateId={preselectedCand} onRunPrompt={onRunPrompt} />
      ) : (
        <CareersReferralsTab />
      )}
    </div>
  )
}
