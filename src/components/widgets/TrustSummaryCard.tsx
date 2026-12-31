import { FileText, Lock, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import type { TrustTabId } from '../../types/hrms'

interface TrustSummaryCardProps {
  onOpenTrust: (tab: TrustTabId) => void
}

export default function TrustSummaryCard({ onOpenTrust }: TrustSummaryCardProps) {
  return (
    <div className="animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-[#1A63DB]" strokeWidth={1.85} />
        <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
          Harchiq Security & Trust Center
        </h3>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] p-3">
          <div className="text-[12px] font-semibold text-[#0D0D0D]">Strict 5-Role RBAC</div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#6E6E6E]">
            Salaries, payroll, and IT controls remain strictly scoped in both UI and Voice Mode.
          </p>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] p-3">
          <div className="text-[12px] font-semibold text-[#0D0D0D]">On-Demand Sensors</div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#6E6E6E]">
            Camera, mic, and GPS run only when you act—never silently in the background.
          </p>
        </div>
        <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] p-3">
          <div className="text-[12px] font-semibold text-[#0D0D0D]">Your Data Controls</div>
          <p className="mt-1 text-[11px] leading-relaxed text-[#6E6E6E]">
            Delete enrolled face data, toggle consents, or export your own records anytime.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onOpenTrust('security')}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#1554BE]"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Open Security Center
        </button>
        <button
          type="button"
          onClick={() => onOpenTrust('privacy')}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
        >
          <Lock className="h-3.5 w-3.5 text-[#525252]" />
          Read Privacy
        </button>
        <button
          type="button"
          onClick={() => onOpenTrust('terms')}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
        >
          <FileText className="h-3.5 w-3.5 text-[#525252]" />
          Read Terms
        </button>
        <button
          type="button"
          onClick={() => onOpenTrust('controls')}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#0D0D0D] hover:bg-[#F4F4F4]"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#525252]" />
          Manage My Data
        </button>
      </div>
    </div>
  )
}
