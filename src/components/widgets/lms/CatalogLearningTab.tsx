import { ArrowUpRight, CheckCircle2, Circle, Clock, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { LmsCategory } from '../../../types/hrms'

const CATEGORIES: Array<'All' | LmsCategory> = [
  'All',
  'Engineering & AI',
  'Product & Design',
  'HR Ops',
  'Sales & Growth',
  'Leadership',
  'Soft Skills',
]

interface CatalogLearningTabProps {
  onRunPrompt?: (prompt: string) => void
}

export default function CatalogLearningTab({ onRunPrompt }: CatalogLearningTabProps) {
  const {
    currentUser,
    lmsCourses,
    lmsEnrollments,
    enrollLmsCourse,
    toggleCourseCheckpoint,
  } = useHarchiq()

  const [category, setCategory] = useState<'All' | LmsCategory>('All')
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null)

  const empId = currentUser?.id ?? 'EMP-SELF'

  const filtered = useMemo(
    () =>
      category === 'All'
        ? lmsCourses
        : lmsCourses.filter((c) => c.category === category),
    [lmsCourses, category]
  )

  const activeCourse = lmsCourses.find((c) => c.id === activeCourseId) ?? null
  const activeEnrollment = activeCourse
    ? lmsEnrollments.find((e) => e.courseId === activeCourse.id && e.employeeId === empId)
    : undefined

  return (
    <div className="space-y-4">
      {/* Mandatory Compliance Cross-Link Strip */}
      <div className="flex flex-col justify-between gap-2 rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3.5 py-2.5 text-[12px] text-[#404040] sm:flex-row sm:items-center">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803D]" />
          Mandatory POSH, Ethics & InfoSec trainings live inside Governance.
        </span>
        {onRunPrompt && (
          <button
            type="button"
            onClick={() => onRunPrompt('Policies & training')}
            className="inline-flex items-center gap-1 self-start font-medium text-[#1A63DB] sm:self-center"
          >
            Open Compliance Training
            <ArrowUpRight className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Category chips */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`min-h-[36px] shrink-0 rounded-full border px-3 text-[12px] font-medium transition-colors ${
              category === cat
                ? 'border-[#171717] bg-[#171717] text-white'
                : 'border-[#E5E5E5] bg-white text-[#404040] hover:border-[#171717]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Active Course Checkpoint Drawer */}
      {activeCourse && (
        <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-medium text-[#1D4ED8]">
                {activeCourse.category} · {activeCourse.format} · {activeCourse.durationHrs} hrs
              </div>
              <h4 className="mt-0.5 text-[15px] font-semibold text-[#0D0D0D]">
                {activeCourse.title}
              </h4>
              <p className="mt-0.5 text-[12px] text-[#404040]">{activeCourse.summary}</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveCourseId(null)}
              className="rounded-full border border-[#BFDBFE] bg-white px-3 py-1 text-[11.5px] font-medium text-[#1D4ED8]"
            >
              Close
            </button>
          </div>

          <div className="mt-3 space-y-2 rounded-xl border border-[#DBEAFE] bg-white p-3">
            <div className="text-[12px] font-semibold text-[#0D0D0D]">
              Lesson Checkpoints ({activeEnrollment?.completedCheckpoints.length ?? 0}/
              {activeCourse.checkpoints.length})
            </div>
            {activeCourse.checkpoints.map((cp, idx) => {
              const done = Boolean(activeEnrollment?.completedCheckpoints.includes(idx))
              return (
                <button
                  key={cp}
                  type="button"
                  onClick={() => toggleCourseCheckpoint(activeCourse.id, idx)}
                  className="flex min-h-[38px] w-full items-center gap-2 text-left text-[12.5px]"
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
                  )}
                  <span className={done ? 'text-[#6E6E6E] line-through' : 'text-[#0D0D0D]'}>
                    {cp}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Course grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((course) => {
          const enr = lmsEnrollments.find(
            (e) => e.courseId === course.id && e.employeeId === empId
          )
          const done = enr?.completedCheckpoints.length ?? 0
          const total = course.checkpoints.length
          const pct = total === 0 ? 0 : Math.round((done / total) * 100)

          return (
            <div
              key={course.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E6E6E]">
                  <span className="rounded-full border border-[#E5E5E5] bg-[#F9F9F8] px-2 py-0.5 font-medium text-[#404040]">
                    {course.category}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {course.durationHrs}h · {course.level}
                  </span>
                </div>
                <h4 className="mt-2 text-[14px] font-semibold text-[#0D0D0D]">{course.title}</h4>
                <p className="mt-1 text-[12px] text-[#6E6E6E]">{course.summary}</p>
                <div className="mt-1.5 text-[11px] text-[#6E6E6E]">Format: {course.format}</div>

                {enr && (
                  <div className="mt-2.5">
                    <div className="mb-1 flex justify-between text-[11px]">
                      <span className="text-[#6E6E6E]">Progress</span>
                      <span className="font-medium text-[#0D0D0D]">{pct}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#EDEDED]">
                      <div
                        className="h-full rounded-full bg-[#1A63DB]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!enr) enrollLmsCourse(course.id)
                  setActiveCourseId(course.id)
                }}
                className={`mt-3 min-h-[40px] w-full rounded-full px-4 text-[12px] font-medium ${
                  enr
                    ? 'border border-[#171717] bg-white text-[#0D0D0D]'
                    : 'bg-[#1A63DB] text-white'
                }`}
              >
                {enr ? (pct === 100 ? 'Completed · Review' : 'Continue') : 'Enroll'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
