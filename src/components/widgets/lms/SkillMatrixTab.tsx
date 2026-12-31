import { CheckCircle2 } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeSkillGaps } from '../../../lib/lmsEngine'

const LEVEL_LABEL: Record<number, string> = {
  0: 'Not Rated',
  1: '1 · Beginner',
  2: '2 · Working',
  3: '3 · Proficient',
  4: '4 · Mentor',
}

interface SkillMatrixTabProps {
  onAssignCourse?: () => void
}

export default function SkillMatrixTab({ onAssignCourse }: SkillMatrixTabProps) {
  const {
    role,
    currentUser,
    lmsSkills,
    skillRatings,
    updateEmployeeSkill,
    verifyEmployeeSkill,
  } = useHarchiq()

  const empId = currentUser?.id ?? 'EMP-SELF'
  const gaps = computeSkillGaps(
    lmsSkills,
    skillRatings,
    role === 'employee' || role === 'it-admin' ? empId : undefined
  )

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3.5 py-2.5 text-[12px] text-[#404040]">
        Proficiency scale: <strong>1 Beginner</strong> · <strong>2 Working</strong> ·{' '}
        <strong>3 Proficient</strong> · <strong>4 Mentor</strong>. Red/amber pills indicate skill
        gaps below target level.
      </div>

      {/* Gap Heatmap */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {gaps.map(({ skill, currentLevel, gap, verified }) => (
          <div
            key={skill.id}
            className={`rounded-2xl border p-3.5 ${
              gap > 0 ? 'border-[#FDE68A] bg-[#FFFBEB]' : 'border-[#E5E5E5] bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[13px] font-semibold text-[#0D0D0D]">{skill.name}</div>
                <div className="text-[11px] text-[#6E6E6E]">
                  {skill.department} · Target L{skill.targetLevel}
                </div>
              </div>
              <span
                className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                  gap > 0
                    ? 'border-[#FDE68A] bg-white text-[#92400E]'
                    : 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'
                }`}
              >
                {gap > 0 ? `Gap: -${gap}` : 'On Target'}
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[11.5px] text-[#404040]">
                Avg/Self: <strong>{LEVEL_LABEL[Math.round(currentLevel)] ?? currentLevel}</strong>
                {verified && <CheckCircle2 className="h-3.5 w-3.5 text-[#15803D]" />}
              </span>

              <div className="flex items-center gap-1">
                {([1, 2, 3, 4] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => updateEmployeeSkill(skill.id, lvl)}
                    className="h-7 w-7 rounded-md border border-[#E5E5E5] bg-white text-[11px] font-medium text-[#0D0D0D] hover:border-[#1A63DB]"
                    title={`Set self-assessment L${lvl}`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {gap > 0 && onAssignCourse && (
              <button
                type="button"
                onClick={onAssignCourse}
                className="mt-2 text-[11.5px] font-medium text-[#1A63DB]"
              >
                Assign Recommended Course →
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Team Verification Queue (Manager / HR / Exec) */}
      {(role === 'manager' || role === 'hr-admin' || role === 'executive') && (
        <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
          <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
            Submitted Skill Ratings
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-[12px]">
              <thead>
                <tr className="border-b border-[#EDEDED] text-[11px] text-[#6E6E6E]">
                  <th className="py-2 font-medium">Employee</th>
                  <th className="py-2 font-medium">Skill</th>
                  <th className="py-2 font-medium">Level</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {skillRatings.map((r) => {
                  const sk = lmsSkills.find((s) => s.id === r.skillId)
                  return (
                    <tr key={`${r.employeeId}-${r.skillId}`}>
                      <td className="py-2 font-medium text-[#0D0D0D]">{r.employeeName}</td>
                      <td className="py-2 text-[#404040]">{sk?.name ?? r.skillId}</td>
                      <td className="py-2 text-[#404040]">L{r.level}</td>
                      <td className="py-2">
                        {r.verified ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F0FDF4] px-2 py-0.5 text-[10.5px] font-medium text-[#15803D]">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified
                          </span>
                        ) : role !== 'executive' ? (
                          <button
                            type="button"
                            onClick={() => verifyEmployeeSkill(r.employeeId, r.skillId)}
                            className="rounded-full border border-[#1A63DB] px-2.5 py-0.5 text-[10.5px] font-medium text-[#1A63DB]"
                          >
                            Verify
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#6E6E6E]">Pending</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
