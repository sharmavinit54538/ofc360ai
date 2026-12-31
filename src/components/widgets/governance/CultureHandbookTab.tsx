import { Send } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { renderDocumentBody } from '../../../lib/documentEngine'

interface CultureHandbookTabProps {
  onRunPrompt: (prompt: string) => void
}

export default function CultureHandbookTab({ onRunPrompt }: CultureHandbookTabProps) {
  const { cultureProfile, handbookChapters, kudosPosts } = useHarchiq()
  const [selectedId, setSelectedId] = useState(handbookChapters[0]?.id ?? 'hb-1')
  const filteredChapters = handbookChapters

  const activeChapter =
    filteredChapters.find((c) => c.id === selectedId) ?? filteredChapters[0]

  return (
    <div className="space-y-5 p-4">
      {/* Mission & Vision */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-4">
          <div className="text-[10.5px] font-semibold uppercase tracking-wide text-[#6E6E6E]">Mission</div>
          <p className="mt-1 text-[14px] leading-relaxed text-[#0D0D0D]">{cultureProfile.mission}</p>
        </div>
        <div className="rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-4">
          <div className="text-[10.5px] font-semibold uppercase tracking-wide text-[#6E6E6E]">Vision</div>
          <p className="mt-1 text-[14px] leading-relaxed text-[#0D0D0D]">{cultureProfile.vision}</p>
        </div>
      </div>

      {/* Core Values synced live with Kudos */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-[13px] font-semibold text-[#0D0D0D]">Core Values (Live Kudos Sync)</h4>
          <button
            type="button"
            onClick={() => onRunPrompt('Give kudos')}
            className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
          >
            <Send className="h-3 w-3" /> Give Value Kudos →
          </button>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {cultureProfile.values.map((v) => {
            const count = kudosPosts.filter((k) => k.valueTag === v.tag).length
            return (
              <div key={v.tag} className="rounded-xl border border-[#E5E5E5] bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-semibold text-[#0D0D0D]">{v.tag}</span>
                  <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] font-medium tabular-nums text-[#525252]">
                    {count} kudos
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-[#525252]">{v.description}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Handbook Reader */}
      {filteredChapters.length > 0 && (
        <div className="grid grid-cols-1 gap-4 border-t border-[#EDEDED] pt-4 md:grid-cols-12">
          <div className="space-y-1 md:col-span-4">
            {filteredChapters.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`w-full rounded-xl px-3 py-2 text-left text-[12px] transition-colors ${
                  activeChapter?.id === c.id
                    ? 'bg-[#0D0D0D] font-medium text-white'
                    : 'bg-[#FAFAFA] text-[#404040] hover:bg-[#EFEFEF]'
                }`}
              >
                {c.order}. {c.title}
              </button>
            ))}
          </div>
          {activeChapter && (
            <div className="rounded-2xl border border-[#E5E5E5] bg-white p-5 md:col-span-8">
              <div className="flex items-center justify-between border-b border-[#EDEDED] pb-2.5">
                <h5 className="text-[14px] font-semibold text-[#0D0D0D]">{activeChapter.title}</h5>
                <span className="text-[10.5px] text-[#6E6E6E]">
                  v{activeChapter.version} · {activeChapter.lastUpdated}
                </span>
              </div>
              <div className="mt-3 max-w-[70ch]">{renderDocumentBody(activeChapter.body)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
