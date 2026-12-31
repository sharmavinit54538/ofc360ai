import { Compass } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computePathProgress } from '../../../lib/lmsEngine'

export default function LearningPathsTab() {
  const { currentUser, lmsPaths, lmsCourses, lmsEnrollments } = useHarchiq()
  const empId = currentUser?.id ?? 'EMP-SELF'

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {lmsPaths.map((path) => {
        const prog = computePathProgress(path, lmsCourses, lmsEnrollments, empId)
        return (
          <div
            key={path.id}
            className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Compass className="h-4 w-4 text-[#1A63DB]" />
                <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10.5px] font-medium text-[#404040]">
                  {path.targetRole}
                </span>
              </div>
              <h4 className="mt-2 text-[14.5px] font-semibold text-[#0D0D0D]">{path.title}</h4>
              <p className="mt-1 text-[12px] text-[#6E6E6E]">{path.description}</p>

              <ul className="mt-3 space-y-1 border-t border-[#F0F0F0] pt-2.5 text-[12px] text-[#404040]">
                {path.courseIds.map((cid) => {
                  const c = lmsCourses.find((x) => x.id === cid)
                  return <li key={cid}>• {c?.title ?? cid}</li>
                })}
              </ul>
            </div>

            <div className="mt-4">
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-[#6E6E6E]">
                  {prog.completedCourses}/{prog.totalCourses} courses done
                </span>
                <span className="font-medium text-[#0D0D0D]">{prog.pct}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#EDEDED]">
                <div className="h-full rounded-full bg-[#1A63DB]" style={{ width: `${prog.pct}%` }} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
