import { Layers } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import AccessRestrictedCard from '../AccessRestrictedCard'

export default function OnboardingTemplatesTab() {
  const { onboardingTemplates, role, setRole } = useHarchiq()

  if (role !== 'hr-admin' && role !== 'executive') {
    return (
      <AccessRestrictedCard
        feature="Onboarding Track Templates"
        requiredRoles={['hr-admin', 'executive']}
        onSwitchRole={setRole}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {onboardingTemplates.map((tpl) => (
        <div
          key={tpl.id}
          className="rounded-2xl border border-[#E5E5E5] bg-white p-4"
        >
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#1A63DB]" />
            <div className="text-[14px] font-semibold text-[#0D0D0D]">{tpl.name}</div>
          </div>
          <p className="mt-1 text-[12px] text-[#6E6E6E]">{tpl.description}</p>
          <div className="mt-3 space-y-1.5 border-t border-[#EDEDED] pt-3">
            {tpl.tasks.map((task, idx) => (
              <div
                key={`${tpl.id}-${idx}`}
                className="flex items-start justify-between gap-2 text-[12px]"
              >
                <span className="text-[#404040]">
                  <span className="font-medium text-[#0D0D0D]">{task.group}:</span> {task.title}
                </span>
                <span className="shrink-0 rounded-md bg-[#F4F4F4] px-1.5 py-0.5 text-[10.5px] font-medium text-[#6E6E6E]">
                  D{task.dayOffset >= 0 ? `+${task.dayOffset}` : task.dayOffset}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
