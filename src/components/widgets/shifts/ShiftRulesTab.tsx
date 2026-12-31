import { useHarchiq } from '../../../data/harchiqStore'

export default function ShiftRulesTab() {
  const { shiftTemplates, projects } = useHarchiq()

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[11.5px] text-[#B45309]">
        Verify working-hour limits, weekly-off rules, night-shift consent &amp; overtime multipliers under applicable state labour laws.
      </div>

      <div className="space-y-2">
        <h4 className="text-[13px] font-semibold text-[#0D0D0D]">Shift Templates ({shiftTemplates.length})</h4>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {shiftTemplates.map((t) => (
            <div key={t.id} className="rounded-xl border border-[#E5E5E5] bg-white p-3.5 text-[12px]">
              <div className="flex items-center justify-between">
                <strong className="text-[#0D0D0D]">{t.name}</strong>
                {t.isNightShift && (
                  <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-medium text-[#1A63DB]">Night</span>
                )}
              </div>
              <div className="mt-1 tabular-nums text-[#525252]">{t.shortLabel} · Grace: {t.graceMinutes}m</div>
              <div className="mt-0.5 text-[10.5px] text-[#8E8E8E]">{t.overtimeMultiplierNote}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 border-t border-[#EDEDED] pt-3">
        <h4 className="text-[13px] font-semibold text-[#0D0D0D]">Timesheet Projects ({projects.length})</h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {projects.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl border border-[#EDEDED] bg-[#FAFAFA] px-3.5 py-2.5 text-[12px]">
              <div>
                <div className="font-medium text-[#0D0D0D]">{p.name}</div>
                <div className="text-[10.5px] text-[#6E6E6E]">{p.clientLabel}</div>
              </div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] ring-1 ring-[#E5E5E5]">
                {p.billableDefault ? 'Billable' : 'Internal'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
