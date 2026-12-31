import { FileText, IdCard, Palette, ScrollText } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { DocumentsSuiteTabId, DocumentType } from '../../../types/hrms'
import AccessRestrictedCard from '../AccessRestrictedCard'
import IdCardStudioTab from './IdCardStudioTab'
import IssuedRequestsTab from './IssuedRequestsTab'
import LettersBuilderTab from './LettersBuilderTab'
import TemplatesBrandTab from './TemplatesBrandTab'

interface DocumentsSuiteCardProps {
  initialTab?: DocumentsSuiteTabId
  initialSubView?: 'issued' | 'requests' | 'verify'
  preselectedDocType?: DocumentType
  preselectedEmployeeId?: string
  onRunPrompt: (prompt: string) => void
}

const TABS: { id: DocumentsSuiteTabId; label: string; icon: typeof FileText }[] = [
  { id: 'letters', label: 'Letters & Builder', icon: FileText },
  { id: 'id-cards', label: 'ID Card Studio', icon: IdCard },
  { id: 'templates', label: 'Templates & Brand', icon: Palette },
  { id: 'register', label: 'Issued & Requests', icon: ScrollText },
]

export default function DocumentsSuiteCard({
  initialTab,
  initialSubView,
  preselectedDocType,
  preselectedEmployeeId,
  onRunPrompt,
}: DocumentsSuiteCardProps) {
  const { role, documentRequests, issuedDocuments, idCards } = useHarchiq()

  const defaultTab: DocumentsSuiteTabId =
    initialTab ?? (role === 'it-admin' ? 'id-cards' : role === 'employee' ? 'id-cards' : 'letters')

  const [tab, setTab] = useState<DocumentsSuiteTabId>(defaultTab)
  const [subView, setSubView] = useState<'issued' | 'requests' | 'verify'>(initialSubView ?? 'issued')
  const [linkedDocType, setLinkedDocType] = useState<DocumentType | undefined>(preselectedDocType)
  const [linkedEmpId, setLinkedEmpId] = useState<string | undefined>(preselectedEmployeeId)
  const [linkedReqId, setLinkedReqId] = useState<string | undefined>(undefined)

  const pendingReqCount = documentRequests.filter((r) => r.status === 'Pending').length
  const activeCardsCount = idCards.filter((c) => c.status === 'Active').length

  const handleFulfillRequest = (
    empId: string,
    type: DocumentType | 'id-card',
    requestId: string
  ) => {
    setLinkedEmpId(empId)
    setLinkedReqId(requestId)
    if (type === 'id-card') {
      setTab('id-cards')
    } else {
      setLinkedDocType(type)
      setTab('letters')
    }
  }

  const isTabRestricted = (t: DocumentsSuiteTabId): boolean => {
    if (t === 'letters' && (role === 'it-admin' || role === 'employee')) return true
    if (t === 'templates' && (role === 'manager' || role === 'employee')) return true
    return false
  }

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEDED] px-4 pt-3.5 pb-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
            Documents & ID Card Studio
          </h3>
          <p className="text-[11px] text-[#6E6E6E]">
            {issuedDocuments.filter((d) => d.status === 'Issued').length} issued letters ·{' '}
            {activeCardsCount} active ID cards
            {pendingReqCount > 0 ? ` · ${pendingReqCount} pending requests` : ''}
          </p>
        </div>

        <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[10.5px] font-medium capitalize text-[#525252]">
          {role.replace('-', ' ')}
        </span>
      </div>

      {/* 4 Clean Underline Tabs */}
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
              {t.id === 'register' && pendingReqCount > 0 && (
                <span className="rounded-full bg-[#FFFBEB] px-1.5 py-0.2 text-[10px] font-semibold text-[#B45309]">
                  {pendingReqCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Body */}
      {isTabRestricted(tab) ? (
        <div className="p-4">
          <AccessRestrictedCard
            feature={
              tab === 'letters'
                ? 'HR Letter Generator'
                : 'Letterhead, Seal & Templates'
            }
            requiredRoles={
              tab === 'letters'
                ? ['hr-admin', 'executive', 'manager']
                : ['hr-admin', 'executive', 'it-admin']
            }
          />
        </div>
      ) : tab === 'letters' ? (
        <LettersBuilderTab
          preselectedDocType={linkedDocType}
          preselectedEmployeeId={linkedEmpId}
          linkedRequestId={linkedReqId}
          onRunPrompt={onRunPrompt}
          onIssuedSuccess={() => setLinkedReqId(undefined)}
        />
      ) : tab === 'id-cards' ? (
        <IdCardStudioTab
          preselectedEmployeeId={linkedEmpId}
          linkedRequestId={linkedReqId}
        />
      ) : tab === 'templates' ? (
        <TemplatesBrandTab />
      ) : (
        <IssuedRequestsTab
          initialSubView={subView}
          onFulfillRequest={(empId, type, reqId) => {
            setSubView('issued')
            handleFulfillRequest(empId, type, reqId)
          }}
        />
      )}
    </div>
  )
}
