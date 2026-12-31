import { AlertTriangle, CheckCircle2, FileCheck2, MapPin } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { maskIdValue } from '../../../lib/onboardingEngine'

const REQUIRED_DOCS = [
  'PAN Card',
  'Masked ID',
  'Education Cert',
  'Prior Relieving Proof',
  'Bank Details',
  'Emergency Contact',
]

export default function PreBoardingPortalTab() {
  const { onboardingJourneys, submitPreboardingDoc } = useHarchiq()
  const [selectedId, setSelectedId] = useState(onboardingJourneys[0]?.id ?? '')
  const [docType, setDocType] = useState(REQUIRED_DOCS[1])
  const [refInput, setRefInput] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const journey = onboardingJourneys.find((j) => j.id === selectedId) ?? onboardingJourneys[0]

  if (!journey) {
    return (
      <div className="rounded-2xl border border-dashed border-[#E5E5E5] p-6 text-center text-[13px] text-[#6E6E6E]">
        No pre-boarding journeys found.
      </div>
    )
  }

  const handleSubmitDoc = () => {
    const masked = refInput.trim() ? ` (${maskIdValue(refInput)})` : ' (Metadata Logged)'
    const label = `${docType}${masked}`
    submitPreboardingDoc(journey.id, label)
    setRefInput('')
    setNotice(`Recorded "${label}" safely as masked metadata.`)
    setTimeout(() => setNotice(null), 3000)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-[#F9F9F8] p-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-wide text-[#6E6E6E]">
            Welcome Preview
          </div>
          <h4 className="mt-0.5 text-[16px] font-semibold text-[#0D0D0D]">
            Welcome to Ofc360, {journey.name}!
          </h4>
          <p className="mt-1 inline-flex items-center gap-1 text-[12px] text-[#6E6E6E]">
            <MapPin className="h-3.5 w-3.5" />
            Day-1 Arrival: {journey.branch} · {journey.joiningDate} · Buddy: {journey.buddyName}
          </p>
        </div>

        <select
          value={journey.id}
          onChange={(e) => setSelectedId(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] sm:text-sm"
        >
          {onboardingJourneys.map((j) => (
            <option key={j.id} value={j.id}>
              {j.name} ({j.stage})
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[12px] text-[#92400E]">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
        <div>
          <strong>Privacy Notice (Demo Mode):</strong> Only document metadata and masked last-4
          digits (e.g. <code>••••4321</code>) are stored here. Do <strong>not</strong> upload raw
          unencrypted Aadhaar/PAN images in a browser demo.
        </div>
      </div>

      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
          Submitted Document Metadata ({journey.docsSubmitted.length})
        </div>
        <div className="flex flex-wrap gap-2">
          {journey.docsSubmitted.map((doc, idx) => (
            <span
              key={`${doc}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1 text-[12px] font-medium text-[#15803D]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {doc}
            </span>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 border-t border-[#EDEDED] pt-4 sm:grid-cols-3">
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] sm:text-sm"
          >
            {REQUIRED_DOCS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            placeholder="Ref digits (auto-masked)"
            className="min-h-[44px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base text-[#0D0D0D] placeholder:text-[#9CA3AF] sm:text-sm"
          />
          <button
            type="button"
            onClick={handleSubmitDoc}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#1A63DB] px-4 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
          >
            <FileCheck2 className="h-4 w-4" />
            Record Metadata
          </button>
        </div>

        {notice && (
          <div className="mt-2.5 text-[12px] font-medium text-[#15803D]">{notice}</div>
        )}
      </div>
    </div>
  )
}
