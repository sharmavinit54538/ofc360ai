import { BookOpen, Plus, Search, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { HelpdeskCategory } from '../../../types/hrms'

const CATEGORIES: HelpdeskCategory[] = [
  'HR & Policy',
  'Payroll & Tax',
  'Attendance & Leave',
  'IT & Hardware',
  'Access & SSO',
  'Workplace / Admin',
]

export default function KnowledgeBaseTab() {
  const { helpdeskKbArticles, voteKbArticle, addKbArticle, role } = useHarchiq()
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<HelpdeskCategory>('IT & Hardware')
  const [summary, setSummary] = useState('')
  const [answer, setAnswer] = useState('')

  const canEdit = role === 'hr-admin' || role === 'it-admin'

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return helpdeskKbArticles
    return helpdeskKbArticles.filter((a) =>
      `${a.title} ${a.summary} ${a.answer} ${a.category} ${a.tags.join(' ')}`
        .toLowerCase()
        .includes(q)
    )
  }, [helpdeskKbArticles, search])

  const handleAdd = () => {
    if (!title.trim() || !answer.trim()) return
    addKbArticle({
      title: title.trim(),
      category,
      summary: summary.trim() || answer.trim().slice(0, 90),
      answer: answer.trim(),
      tags: category.toLowerCase().split(/\W+/).filter(Boolean),
    })
    setTitle('')
    setSummary('')
    setAnswer('')
    setShowAdd(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search FAQs, handbook summaries, payslip, Wi-Fi..."
            className="min-h-[44px] w-full rounded-xl border border-[#E5E5E5] bg-white pl-9 pr-3 text-base text-[#0D0D0D] placeholder:text-[#9CA3AF] sm:text-sm"
          />
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#1A63DB] px-4 text-[12.5px] font-medium text-white"
          >
            <Plus className="h-4 w-4" />
            Add Article
          </button>
        )}
      </div>

      {showAdd && canEdit && (
        <div className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="text-[13px] font-semibold text-[#0D0D0D]">New Knowledge Base Article</div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Article question / title"
              className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as HelpdeskCategory)}
              className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Short 1-line summary (optional)"
            className="min-h-[42px] w-full rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
          />
          <textarea
            rows={2}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Full helpful answer..."
            className="w-full rounded-xl border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="min-h-[38px] rounded-full border border-[#E5E5E5] bg-white px-4 text-[12px] font-medium text-[#404040]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="min-h-[38px] rounded-full bg-[#1A63DB] px-4 text-[12px] font-medium text-white"
            >
              Save Article
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((art) => (
          <div key={art.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2.5 py-0.5 text-[10.5px] font-medium text-[#404040]">
                <BookOpen className="h-3 w-3 text-[#1A63DB]" />
                {art.category}
              </span>
              <span className="text-[10.5px] text-[#6E6E6E]">Updated {art.updatedAt}</span>
            </div>
            <h4 className="mt-2 text-[13.5px] font-semibold text-[#0D0D0D]">{art.title}</h4>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#404040]">{art.answer}</p>
            <div className="mt-3 flex items-center gap-2 border-t border-[#F0F0F0] pt-2.5">
              <span className="text-[11px] text-[#6E6E6E]">Helpful?</span>
              <button
                type="button"
                onClick={() => voteKbArticle(art.id, true)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 text-[11px] font-medium text-[#404040] hover:border-[#15803D] hover:text-[#15803D]"
              >
                <ThumbsUp className="h-3 w-3" />
                {art.helpfulYes}
              </button>
              <button
                type="button"
                onClick={() => voteKbArticle(art.id, false)}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 text-[11px] font-medium text-[#404040] hover:border-[#B91C1C] hover:text-[#B91C1C]"
              >
                <ThumbsDown className="h-3 w-3" />
                {art.helpfulNo}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
