import { Lock } from 'lucide-react'
import { ROLE_META, useHarchiq } from '../../data/harchiqStore'
import type { UserRole } from '../../types/hrms'

interface AccessRestrictedCardProps {
  feature: string
  requiredRoles: UserRole[]
  onSwitchRole?: (role: UserRole) => void
}

export default function AccessRestrictedCard({
  feature,
  requiredRoles,
  onSwitchRole,
}: AccessRestrictedCardProps) {
  const { role } = useHarchiq()

  return (
    <div className="animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F4F4] text-[#0D0D0D]">
          <Lock className="h-4 w-4" strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
            Access Restricted
          </h3>
          <p className="mt-1 text-[13px] leading-relaxed text-[#6E6E6E]">
            Your current role (<span className="font-medium text-[#0D0D0D]">{ROLE_META[role].label}</span>) does not have permission to open{' '}
            <span className="font-medium text-[#0D0D0D]">{feature}</span>.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#6E6E6E]">Required role:</span>
            {requiredRoles.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onSwitchRole?.(r)}
                className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-medium text-[#0D0D0D] transition-colors hover:border-[#171717] hover:bg-white"
              >
                Switch to {ROLE_META[r].label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
