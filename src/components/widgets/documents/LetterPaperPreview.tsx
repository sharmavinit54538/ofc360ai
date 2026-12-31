import { formatDocDate, formatINRPlain, renderDocumentBody } from '../../../lib/documentEngine'
import type {
  CompensationBreakupRow,
  IssuedDocumentStatus,
  LetterheadConfig,
} from '../../../types/hrms'

interface LetterPaperPreviewProps {
  brand: LetterheadConfig
  refNumber: string
  dateIso: string
  recipientName: string
  recipientLine?: string
  subjectLine: string
  bodyText: string
  compensationRows?: CompensationBreakupRow[]
  includeSignatureBlock: boolean
  includeSeal: boolean
  status: IssuedDocumentStatus
  showDraftWatermark?: boolean
  printId?: string
}

export default function LetterPaperPreview({
  brand,
  refNumber,
  dateIso,
  recipientName,
  recipientLine,
  subjectLine,
  bodyText,
  compensationRows,
  includeSignatureBlock,
  includeSeal,
  status,
  showDraftWatermark = false,
  printId = 'printable-letter',
}: LetterPaperPreviewProps) {
  const showWatermark = showDraftWatermark || status === 'Draft' || status === 'Pending Approval'
  const watermarkText = status === 'Pending Approval' ? 'PENDING APPROVAL' : 'DRAFT'

  const renderHeader = () => {
    if (brand.headerStyle === 'Top Band') {
      return (
        <div className="-mx-7 -mt-7 mb-5 bg-[#0D0D0D] px-7 py-4 text-white sm:-mx-9 sm:-mt-9 sm:px-9">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              {brand.logoDataUrl ? (
                <img src={brand.logoDataUrl} alt="" className="h-8 w-8 rounded bg-white object-contain p-0.5" />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded bg-white text-[13px] font-bold text-[#0D0D0D]">
                  {brand.companyName.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <div className="text-[16px] font-bold tracking-[-0.02em]">{brand.companyName}</div>
                <div className="text-[10.5px] text-[#D4D4D4]">{brand.tagline}</div>
              </div>
            </div>
            <div className="text-right text-[10px] leading-relaxed text-[#D4D4D4]">
              <div>{brand.addressLine}</div>
              <div>
                {brand.email}
                {brand.phone ? ` · ${brand.phone}` : ''}
              </div>
              {brand.website && <div>{brand.website}</div>}
            </div>
          </div>
        </div>
      )
    }

    if (brand.headerStyle === 'Split Executive') {
      return (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b-2 border-[#0D0D0D] pb-4">
          <div className="flex items-center gap-3">
            {brand.logoDataUrl ? (
              <img src={brand.logoDataUrl} alt="" className="h-9 w-9 rounded object-contain" />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1A63DB] text-[14px] font-bold text-white">
                {brand.companyName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <div className="text-[17px] font-bold tracking-[-0.02em] text-[#0D0D0D]">
                {brand.companyName}
              </div>
              <div className="text-[10.5px] text-[#6E6E6E]">{brand.tagline}</div>
            </div>
          </div>
          <div className="text-right text-[10px] leading-relaxed text-[#525252]">
            <div className="font-medium text-[#0D0D0D]">{brand.addressLine}</div>
            <div>{brand.email}</div>
            {(brand.phone || brand.website) && (
              <div>{[brand.phone, brand.website].filter(Boolean).join(' · ')}</div>
            )}
            {brand.registrationLine && (
              <div className="text-[#6E6E6E]">{brand.registrationLine}</div>
            )}
          </div>
        </div>
      )
    }

    return (
      <div className="mb-5 border-b border-[#E5E5E5] pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {brand.logoDataUrl ? (
              <img src={brand.logoDataUrl} alt="" className="h-8 w-8 rounded object-contain" />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D0D0D] text-[13px] font-bold text-white">
                {brand.companyName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <div className="text-[16px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                {brand.companyName}
              </div>
              <div className="text-[10px] text-[#6E6E6E]">{brand.tagline}</div>
            </div>
          </div>
          <div className="text-right text-[10px] text-[#6E6E6E]">
            <div>{brand.addressLine}</div>
            <div>{[brand.email, brand.phone, brand.website].filter(Boolean).join(' · ')}</div>
          </div>
        </div>
        {brand.registrationLine && (
          <div className="mt-1.5 text-[10px] text-[#6E6E6E]">{brand.registrationLine}</div>
        )}
      </div>
    )
  }

  const totalAnnual = compensationRows?.reduce((s, r) => s + r.annualINR, 0) ?? 0
  const totalMonthly = compensationRows?.reduce((s, r) => s + r.monthlyINR, 0) ?? 0

  return (
    <div
      id={printId}
      className={`relative mx-auto flex w-full flex-col justify-between overflow-hidden rounded-xl border border-[#E5E5E5] bg-white p-7 text-[#0D0D0D] shadow-[0_8px_28px_rgba(0,0,0,0.06)] sm:p-9 ${
        brand.paperSize === 'Letter' ? 'aspect-[216/279]' : 'aspect-[210/297]'
      }`}
    >
      {showWatermark && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <span className="-rotate-30 select-none text-[42px] font-bold tracking-[0.18em] text-[#0D0D0D]/[0.05] sm:text-[56px]">
            {watermarkText}
          </span>
        </div>
      )}

      <div className="relative z-10">
        {renderHeader()}

        {/* Ref & Date */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#525252]">
          <div>
            <span className="font-medium text-[#0D0D0D]">Ref:</span>{' '}
            <span className="font-mono">{refNumber}</span>
          </div>
          <div>
            <span className="font-medium text-[#0D0D0D]">Date:</span>{' '}
            {formatDocDate(dateIso) || dateIso}
          </div>
        </div>

        {/* Recipient Block */}
        <div className="mb-4 text-[12px] leading-relaxed">
          <div className="text-[11px] text-[#6E6E6E]">To,</div>
          <div className="font-semibold text-[#0D0D0D]">{recipientName || 'Recipient Name'}</div>
          {recipientLine && <div className="text-[#525252]">{recipientLine}</div>}
        </div>

        {/* Subject */}
        <div className="mb-4 rounded-lg border-l-2 border-[#0D0D0D] bg-[#FAFAFA] px-3 py-1.5 text-[12.5px] font-semibold text-[#0D0D0D]">
          Subject: {subjectLine || 'Untitled Document'}
        </div>

        {/* Body (Safe React JSX parser — no dangerouslySetInnerHTML) */}
        <div className="min-h-[140px]">{renderDocumentBody(bodyText)}</div>

        {/* Optional Compensation Table */}
        {compensationRows && compensationRows.length > 0 && (
          <div className="mt-4 overflow-hidden rounded-lg border border-[#E5E5E5]">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-[#FAFAFA] text-[#525252]">
                <tr>
                  <th className="px-3 py-1.5 font-medium">Component</th>
                  <th className="px-3 py-1.5 text-right font-medium">Monthly (INR)</th>
                  <th className="px-3 py-1.5 text-right font-medium">Annual (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDEDED]">
                {compensationRows.map((row) => (
                  <tr key={row.label}>
                    <td className="px-3 py-1.5 text-[#262626]">{row.label}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-[#262626]">
                      {formatINRPlain(row.monthlyINR)}
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums text-[#262626]">
                      {formatINRPlain(row.annualINR)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-[#FAFAFA] font-semibold text-[#0D0D0D]">
                  <td className="px-3 py-1.5">Total CTC</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">
                    {formatINRPlain(totalMonthly)}
                  </td>
                  <td className="px-3 py-1.5 text-right tabular-nums">
                    {formatINRPlain(totalAnnual)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Signature & Seal */}
        {includeSignatureBlock && (
          <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-[11px] text-[#525252]">For {brand.companyName},</div>
              <div className="mt-3 flex h-12 items-end">
                {brand.signatoryImageDataUrl ? (
                  <img
                    src={brand.signatoryImageDataUrl}
                    alt="Authorized signature"
                    className="max-h-12 max-w-[160px] object-contain"
                  />
                ) : (
                  <div className="w-36 border-b border-dashed border-[#A3A3A3]" />
                )}
              </div>
              <div className="mt-1 text-[12px] font-semibold text-[#0D0D0D]">
                {brand.signatoryName}
              </div>
              <div className="text-[10.5px] text-[#6E6E6E]">{brand.signatoryTitle}</div>
            </div>

            {includeSeal && (brand.sealDataUrl || brand.useGeneratedSeal) && (
              <div className="text-center">
                {brand.sealDataUrl ? (
                  <img src={brand.sealDataUrl} alt="Company seal" className="h-16 w-16 object-contain opacity-85" />
                ) : (
                  <div className="flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#0D0D0D]/55 text-[7px] font-bold uppercase tracking-wider text-[#0D0D0D]/65">
                    <span>{brand.companyName.slice(0, 10)}</span>
                    <span className="my-0.5 h-px w-9 bg-[#0D0D0D]/40" />
                    <span>OFFICIAL</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="relative z-10 mt-6 flex items-center justify-between border-t border-[#EDEDED] pt-2.5 text-[9.5px] text-[#8E8E8E]">
        <span>
          {brand.companyName} · {brand.addressLine}
          {brand.email ? ` · ${brand.email}` : ''}
        </span>
        {brand.showFooterPageNumbers && <span>Page 1 of 1</span>}
      </div>
    </div>
  )
}
