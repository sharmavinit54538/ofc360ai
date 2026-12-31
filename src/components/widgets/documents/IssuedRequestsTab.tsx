import {
  Check,
  Download,
  Eye,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { safeExportCsv } from '../../../lib/documentEngine'
import type {
  DocumentRequestType,
  DocumentType,
  IssuedDocument,
} from '../../../types/hrms'
import LetterPaperPreview from './LetterPaperPreview'

interface IssuedRequestsTabProps {
  initialSubView?: 'issued' | 'requests' | 'verify'
  onFulfillRequest: (
    employeeId: string,
    type: DocumentType | 'id-card',
    requestId: string
  ) => void
}

const REQUEST_TYPES: DocumentRequestType[] = [
  'Address Proof',
  'NOC',
  'Experience Letter',
  'Offer Copy',
  'ID Card Replacement',
  'Custom',
]

export default function IssuedRequestsTab({
  initialSubView = 'issued',
  onFulfillRequest,
}: IssuedRequestsTabProps) {
  const {
    role,
    currentUser,
    letterheadConfig,
    issuedDocuments,
    idCards,
    documentRequests,
    updateIssuedDocumentStatus,
    createDocumentRequest,
    updateDocumentRequestStatus,
    logSecurityEvent,
    getEmployeeById,
  } = useHarchiq()

  const [subView, setSubView] = useState<'issued' | 'requests' | 'verify'>(initialSubView)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [previewDoc, setPreviewDoc] = useState<IssuedDocument | null>(null)
  const [revokeTarget, setRevokeTarget] = useState<IssuedDocument | null>(null)
  const [revokeReason, setRevokeReason] = useState('')
  const [verifyInput, setVerifyInput] = useState('')

  // New request form
  const [showReqForm, setShowReqForm] = useState(false)
  const [reqType, setReqType] = useState<DocumentRequestType>('Address Proof')
  const [reqPurpose, setReqPurpose] = useState('')
  const [reqSalary, setReqSalary] = useState(false)
  const [reqUrgency, setReqUrgency] = useState<'Normal' | 'Urgent'>('Normal')

  const canExport = role === 'hr-admin' || role === 'executive'
  const canApprove = role === 'hr-admin' || role === 'executive'
  const canFulfill = role === 'hr-admin' || role === 'it-admin'

  const visibleDocs = useMemo(() => {
    const q = search.trim().toLowerCase()
    return issuedDocuments.filter((d) => {
      if (role === 'employee' && d.employeeId !== currentUser.id) return false
      if (role === 'manager' && d.confidential && d.employeeId !== currentUser.id) return false
      if (role === 'it-admin') return false
      if (statusFilter !== 'All' && d.status !== statusFilter) return false
      if (q) {
        return (
          d.refNumber.toLowerCase().includes(q) ||
          d.recipientName.toLowerCase().includes(q) ||
          d.documentType.toLowerCase().includes(q) ||
          d.title.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [issuedDocuments, role, currentUser.id, search, statusFilter])

  const visibleRequests = useMemo(() => {
    return documentRequests.filter((r) => {
      if (role === 'employee') return r.employeeId === currentUser.id
      if (role === 'it-admin') return r.requestedType === 'ID Card Replacement' || r.employeeId === currentUser.id
      return true
    })
  }, [documentRequests, role, currentUser.id])

  const verifyResult = useMemo(() => {
    const q = verifyInput.trim().toUpperCase()
    if (!q) return null
    const doc = issuedDocuments.find((d) => d.refNumber.toUpperCase() === q || d.id.toUpperCase() === q)
    if (doc) {
      return {
        kind: 'Letter / Document',
        ref: doc.refNumber,
        type: doc.documentType,
        recipient: doc.recipientName,
        date: doc.issuedDate || doc.effectiveDate,
        status: doc.status,
      }
    }
    const card = idCards.find((c) => c.cardNumber.toUpperCase() === q || c.id.toUpperCase() === q)
    if (card) {
      const emp = getEmployeeById(card.employeeId)
      return {
        kind: 'ID Card',
        ref: card.cardNumber,
        type: `${card.cardType} ID Card`,
        recipient: emp?.name ?? card.employeeId,
        date: card.issuedAt || card.validFrom,
        status: card.status,
      }
    }
    return { kind: 'Not Found' as const }
  }, [verifyInput, issuedDocuments, idCards, getEmployeeById])

  const handleExport = () => {
    safeExportCsv(
      'harchiq-issued-documents.csv',
      ['Ref #', 'Document Type', 'Recipient', 'Status', 'Version', 'Effective Date', 'Issued Date'],
      visibleDocs.map((d) => [
        d.refNumber,
        d.documentType,
        d.recipientName,
        d.status,
        `v${d.version}`,
        d.effectiveDate,
        d.issuedDate ?? '',
      ])
    )
    logSecurityEvent('Document Register Exported', `Exported ${visibleDocs.length} rows to CSV.`)
  }

  const handleSubmitRequest = (e: FormEvent) => {
    e.preventDefault()
    if (!reqPurpose.trim()) return
    createDocumentRequest({
      employeeId: currentUser.id,
      requestedType: reqType,
      purposeNote: reqPurpose,
      includeSalaryFlag: reqSalary,
      urgency: reqUrgency,
    })
    setReqPurpose('')
    setReqSalary(false)
    setShowReqForm(false)
  }

  const mapReqToDocType = (rt: DocumentRequestType): DocumentType | 'id-card' => {
    if (rt === 'ID Card Replacement') return 'id-card'
    if (rt === 'Address Proof') return 'Address Proof / Verification'
    if (rt === 'NOC') return 'NOC'
    if (rt === 'Experience Letter') return 'Experience Certificate'
    if (rt === 'Offer Copy') return 'Offer Letter'
    return 'Custom'
  }

  const badgeTone = (status: string) => {
    if (status === 'Issued' || status === 'Active') return 'bg-[#F0FDF4] text-[#15803D]'
    if (status === 'Pending Approval' || status === 'Pending' || status === 'In Progress')
      return 'bg-[#FFFBEB] text-[#B45309]'
    if (status === 'Revoked' || status === 'Rejected' || status === 'Lost')
      return 'bg-[#FEF2F2] text-[#DC2626]'
    return 'bg-[#F4F4F4] text-[#525252]'
  }

  return (
    <div className="space-y-4 p-4">
      {/* Sub-toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-fit rounded-full bg-[#F4F4F4] p-0.5">
          {(
            [
              { id: 'issued', label: 'Issued Documents' },
              { id: 'requests', label: `Requests (${visibleRequests.filter((r) => r.status === 'Pending').length})` },
              { id: 'verify', label: 'Verify Reference' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubView(t.id)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${
                subView === t.id ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {subView === 'issued' && canExport && (
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11.5px] font-medium hover:bg-[#F4F4F4]"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        )}

        {subView === 'requests' && (
          <button
            type="button"
            onClick={() => setShowReqForm((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1.5 text-[11.5px] font-medium text-white hover:bg-[#1554BE]"
          >
            <Plus className="h-3.5 w-3.5" />
            Request Document / ID
          </button>
        )}
      </div>

      {/* VIEW 1: ISSUED DOCUMENTS */}
      {subView === 'issued' && (
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8E8E]" />
              <input
                type="text"
                placeholder="Search ref #, recipient, or type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-[#E5E5E5] py-1.5 pr-3 pl-8 text-base sm:text-[12.5px]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]"
            >
              <option value="All">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Pending Approval">Pending Approval</option>
              <option value="Issued">Issued</option>
              <option value="Revoked">Revoked</option>
            </select>
          </div>

          {visibleDocs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E5E5] px-4 py-8 text-center text-[12.5px] text-[#6E6E6E]">
              {role === 'it-admin'
                ? 'IT Admin views ID card register inside ID Card Studio.'
                : 'No documents match your filter or role scope.'}
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto rounded-xl border border-[#E5E5E5] sm:block">
                <table className="w-full text-left text-[12px]">
                  <thead className="bg-[#FAFAFA] text-[11px] text-[#6E6E6E]">
                    <tr>
                      <th className="px-3 py-2 font-medium">Ref #</th>
                      <th className="px-3 py-2 font-medium">Document</th>
                      <th className="px-3 py-2 font-medium">Recipient</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                      <th className="px-3 py-2 font-medium">Date</th>
                      <th className="px-3 py-2 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDEDED]">
                    {visibleDocs.map((doc) => (
                      <tr key={doc.id} className="hover:bg-[#FAFAFA]">
                        <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px] text-[#404040]">
                          {doc.refNumber}
                        </td>
                        <td className="px-3 py-2.5 font-medium text-[#0D0D0D]">
                          {doc.documentType}
                          <span className="ml-1.5 text-[10px] text-[#8E8E8E]">v{doc.version}</span>
                        </td>
                        <td className="px-3 py-2.5 text-[#404040]">{doc.recipientName}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${badgeTone(doc.status)}`}>
                            {doc.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-[11px] text-[#6E6E6E]">
                          {doc.issuedDate || doc.effectiveDate}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewDoc(doc)}
                              className="rounded-lg p-1.5 text-[#525252] hover:bg-[#EFEFEF]"
                              title="Preview / Print"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            {canApprove && doc.status === 'Pending Approval' && (
                              <button
                                type="button"
                                onClick={() => updateIssuedDocumentStatus(doc.id, 'Issued')}
                                className="rounded-full bg-[#1A63DB] px-2.5 py-1 text-[10.5px] font-medium text-white"
                              >
                                Approve & Issue
                              </button>
                            )}
                            {role === 'hr-admin' && doc.status === 'Issued' && (
                              <button
                                type="button"
                                onClick={() => setRevokeTarget(doc)}
                                className="rounded-full border border-[#FEE2E2] px-2 py-0.5 text-[10.5px] text-[#DC2626] hover:bg-[#FEF2F2]"
                              >
                                Revoke
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="space-y-2.5 sm:hidden">
                {visibleDocs.map((doc) => (
                  <div key={doc.id} className="space-y-2 rounded-xl border border-[#E5E5E5] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[12.5px] font-semibold text-[#0D0D0D]">{doc.documentType}</div>
                        <div className="font-mono text-[10.5px] text-[#6E6E6E]">{doc.refNumber}</div>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${badgeTone(doc.status)}`}>
                        {doc.status}
                      </span>
                    </div>
                    <div className="text-[11.5px] text-[#525252]">
                      {doc.recipientName} · {doc.issuedDate || doc.effectiveDate}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="rounded-full border border-[#E5E5E5] px-3 py-1 text-[11px] font-medium"
                      >
                        Preview / Print
                      </button>
                      {canApprove && doc.status === 'Pending Approval' && (
                        <button
                          type="button"
                          onClick={() => updateIssuedDocumentStatus(doc.id, 'Issued')}
                          className="rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
                        >
                          Approve & Issue
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* VIEW 2: EMPLOYEE REQUESTS */}
      {subView === 'requests' && (
        <div className="space-y-3">
          {showReqForm && (
            <form
              onSubmit={handleSubmitRequest}
              className="space-y-2.5 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5"
            >
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <select
                  value={reqType}
                  onChange={(e) => setReqType(e.target.value as DocumentRequestType)}
                  className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]"
                >
                  {REQUEST_TYPES.map((rt) => (
                    <option key={rt} value={rt}>{rt}</option>
                  ))}
                </select>
                <select
                  value={reqUrgency}
                  onChange={(e) => setReqUrgency(e.target.value as 'Normal' | 'Urgent')}
                  className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12px]"
                >
                  <option value="Normal">Normal Urgency</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <input
                required
                type="text"
                placeholder="Purpose note (e.g., Bank KYC, Visa, Damaged card)"
                value={reqPurpose}
                onChange={(e) => setReqPurpose(e.target.value)}
                className="w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12px]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-[11.5px] text-[#525252]">
                  <input
                    type="checkbox"
                    checked={reqSalary}
                    onChange={(e) => setReqSalary(e.target.checked)}
                    className="accent-[#0D0D0D]"
                  />
                  Include salary details
                </label>
                <button
                  type="submit"
                  className="rounded-full bg-[#0D0D0D] px-4 py-1.5 text-[12px] font-medium text-white"
                >
                  Submit Request
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {visibleRequests.map((r) => {
              const emp = getEmployeeById(r.employeeId)
              return (
                <div
                  key={r.id}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#E5E5E5] bg-white p-3.5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12.5px] font-semibold text-[#0D0D0D]">{r.requestedType}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${badgeTone(r.status)}`}>
                        {r.status}
                      </span>
                      {r.urgency === 'Urgent' && (
                        <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-medium text-[#DC2626]">
                          Urgent
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11.5px] text-[#525252]">
                      {emp?.name ?? r.employeeId} · {r.purposeNote}
                    </p>
                  </div>
                  {canFulfill && r.status !== 'Issued' && r.status !== 'Rejected' && (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => onFulfillRequest(r.employeeId, mapReqToDocType(r.requestedType), r.id)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1.5 text-[11px] font-medium text-white"
                      >
                        <Check className="h-3 w-3" /> Generate & Fulfill →
                      </button>
                      <button
                        type="button"
                        onClick={() => updateDocumentRequestStatus(r.id, 'Rejected', 'Declined by reviewer')}
                        className="rounded-full border border-[#FEE2E2] px-2.5 py-1.5 text-[11px] text-[#DC2626]"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: LOCAL VERIFY REFERENCE */}
      {subView === 'verify' && (
        <div className="mx-auto max-w-[480px] space-y-3 py-3">
          <div className="text-center">
            <ShieldCheck className="mx-auto h-7 w-7 text-[#1A63DB]" strokeWidth={1.6} />
            <h4 className="mt-1.5 text-[14px] font-semibold text-[#0D0D0D]">Verify Reference Number</h4>
            <p className="text-[11.5px] text-[#6E6E6E]">
              Enter a document ref (e.g., <code className="font-mono">HQ/HR/2026-27/0101</code>) or card number (<code className="font-mono">HQ-ID-1002</code>).
            </p>
          </div>
          <input
            type="text"
            placeholder="HQ/HR/2026-27/0101 or HQ-ID-1002"
            value={verifyInput}
            onChange={(e) => setVerifyInput(e.target.value)}
            className="w-full rounded-xl border border-[#E5E5E5] px-3.5 py-2.5 text-center font-mono text-base sm:text-[13px]"
          />
          {verifyResult && (
            <div className="rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] p-4 text-[12px]">
              {verifyResult.kind === 'Not Found' ? (
                <div className="text-center text-[#DC2626]">No matching record found in local register.</div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#0D0D0D]">{verifyResult.type}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${badgeTone(verifyResult.status ?? '')}`}>
                      {verifyResult.status}
                    </span>
                  </div>
                  <div className="text-[#525252]">Recipient: {verifyResult.recipient}</div>
                  <div className="text-[#525252]">Date: {verifyResult.date}</div>
                  <div className="font-mono text-[11px] text-[#8E8E8E]">{verifyResult.ref}</div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Preview / Print Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="max-h-[90dvh] w-full max-w-[680px] space-y-3 overflow-y-auto rounded-2xl bg-[#F4F4F4] p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#0D0D0D]">
                {previewDoc.refNumber} · {previewDoc.documentType}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    document.body.classList.add('printing-letter')
                    window.print()
                    setTimeout(() => document.body.classList.remove('printing-letter'), 600)
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white"
                >
                  <Printer className="h-3 w-3" /> Print / PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="rounded-full bg-white p-1.5 text-[#525252]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <LetterPaperPreview
              brand={letterheadConfig}
              refNumber={previewDoc.refNumber}
              dateIso={previewDoc.issuedDate || previewDoc.effectiveDate}
              recipientName={previewDoc.recipientName}
              recipientLine={`${previewDoc.recipientDesignation ?? ''} ${previewDoc.recipientDepartment ? `· ${previewDoc.recipientDepartment}` : ''}`}
              subjectLine={previewDoc.subjectLine}
              bodyText={previewDoc.resolvedBody}
              compensationRows={previewDoc.compensationSnapshot}
              includeSignatureBlock={previewDoc.includeSignatureBlock}
              includeSeal={previewDoc.includeSeal}
              status={previewDoc.status}
            />
          </div>
        </div>
      )}

      {/* Revoke Reason Modal */}
      {revokeTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setRevokeTarget(null)}
        >
          <div
            className="w-full max-w-[400px] space-y-3 rounded-2xl bg-white p-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="text-[14px] font-semibold text-[#0D0D0D]">
              Revoke {revokeTarget.refNumber}
            </h4>
            <input
              type="text"
              placeholder="Reason for revocation (required)"
              value={revokeReason}
              onChange={(e) => setRevokeReason(e.target.value)}
              className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12.5px]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRevokeTarget(null)}
                className="rounded-full border border-[#E5E5E5] px-3.5 py-1.5 text-[12px]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!revokeReason.trim()}
                onClick={() => {
                  updateIssuedDocumentStatus(revokeTarget.id, 'Revoked', revokeReason.trim())
                  setRevokeTarget(null)
                  setRevokeReason('')
                }}
                className="rounded-full bg-[#DC2626] px-4 py-1.5 text-[12px] font-medium text-white disabled:opacity-40"
              >
                Confirm Revoke
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
