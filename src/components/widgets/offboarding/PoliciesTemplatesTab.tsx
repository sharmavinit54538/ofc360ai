import { useHarchiq } from '../../../data/harchiqStore'

export default function PoliciesTemplatesTab() {
  const { role, offboardingPolicy, updateOffboardingPolicy } = useHarchiq()
  const editable = role === 'hr-admin'

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[11.5px] text-[#B45309]">
        Notice period, buyout, gratuity, relieving timeline, and final settlement terms vary by employment contract and applicable Indian labour laws. Verify policies with legal counsel / CA before live use.
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="text-[11.5px] text-[#525252]">
          Probation Notice (days)
          <input
            type="number"
            disabled={!editable}
            value={offboardingPolicy.defaultNoticeDaysProbation}
            onChange={(e) => updateOffboardingPolicy({ defaultNoticeDaysProbation: Number(e.target.value) || 30 })}
            className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px] disabled:opacity-60"
          />
        </label>
        <label className="text-[11.5px] text-[#525252]">
          Confirmed Notice (days)
          <input
            type="number"
            disabled={!editable}
            value={offboardingPolicy.defaultNoticeDaysConfirmed}
            onChange={(e) => updateOffboardingPolicy({ defaultNoticeDaysConfirmed: Number(e.target.value) || 60 })}
            className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px] disabled:opacity-60"
          />
        </label>
        <label className="text-[11.5px] text-[#525252]">
          Leadership Notice (days)
          <input
            type="number"
            disabled={!editable}
            value={offboardingPolicy.defaultNoticeDaysLeadership}
            onChange={(e) => updateOffboardingPolicy({ defaultNoticeDaysLeadership: Number(e.target.value) || 90 })}
            className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-3 py-2 text-base sm:text-[12.5px] disabled:opacity-60"
          />
        </label>
      </div>

      <div className="space-y-2 rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-4">
        <div className="text-[12.5px] font-semibold text-[#0D0D0D]">
          Default Clearance Checklist Templates ({offboardingPolicy.defaultTaskTemplates.length})
        </div>
        <div className="divide-y divide-[#EDEDED]">
          {offboardingPolicy.defaultTaskTemplates.map((tpl) => (
            <div key={tpl.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12px]">
              <div>
                <div className="font-medium text-[#0D0D0D]">{tpl.title}</div>
                <div className="text-[11px] text-[#6E6E6E]">{tpl.department} · Owner: {tpl.ownerRole}</div>
              </div>
              {tpl.mandatory && (
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-[#525252] ring-1 ring-[#E5E5E5]">
                  Mandatory
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
