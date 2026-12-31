import { AlertTriangle, Download } from 'lucide-react'
import { useMemo } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { ROSTER_DATES_SEED } from '../../../data/shiftSeedData'
import { detectRosterConflicts, safeExportCsv } from '../../../lib/shiftEngine'

export default function RosterGridTab() {
  const {
    role,
    employees,
    leaveRequests,
    shiftTemplates,
    roster,
    setRosterShift,
    logSecurityEvent,
  } = useHarchiq()

  const canEdit = role === 'manager' || role === 'hr-admin'
  const rosterEmps = employees.filter((e) =>
    ['HQ-1002', 'HQ-1003', 'HQ-1010', 'HQ-1014'].includes(e.id)
  )

  const conflicts = useMemo(
    () => detectRosterConflicts(roster, shiftTemplates, leaveRequests),
    [roster, shiftTemplates, leaveRequests]
  )

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[12px] text-[#6E6E6E]">
          Click any cell to change shift assignment · Conflicts flagged automatically
        </div>
        {role === 'hr-admin' && (
          <button
            type="button"
            onClick={() => {
              safeExportCsv(
                'ofc360-team-roster.csv',
                ['Employee', 'Date', 'Shift ID'],
                roster.map((r) => [r.employeeId, r.date, r.shiftTemplateId])
              )
              logSecurityEvent('Roster CSV Exported', `Exported ${roster.length} rows.`)
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px] font-medium"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        )}
      </div>

      {conflicts.length > 0 && (
        <div className="space-y-1 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[11.5px] text-[#B45309]">
          {conflicts.slice(0, 3).map((c, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>
                <strong>{c.employeeId}</strong> on {c.date}: {c.message}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#E5E5E5]">
        <table className="w-full min-w-[700px] text-left text-[11.5px]">
          <thead className="bg-[#FAFAFA] text-[10.5px] text-[#6E6E6E]">
            <tr>
              <th className="sticky left-0 bg-[#FAFAFA] px-3 py-2 font-medium">Employee</th>
              {ROSTER_DATES_SEED.map((d) => (
                <th key={d} className="px-2 py-2 text-center font-medium">{d.slice(5)}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDEDED]">
            {rosterEmps.map((emp) => (
              <tr key={emp.id}>
                <td className="sticky left-0 bg-white px-3 py-2 font-medium text-[#0D0D0D]">
                  {emp.name}
                </td>
                {ROSTER_DATES_SEED.map((d) => {
                  const assign = roster.find((r) => r.employeeId === emp.id && r.date === d)
                  const val = assign?.shiftTemplateId ?? 'SH-GEN'
                  const hasConflict = conflicts.some((c) => c.employeeId === emp.id && c.date === d)
                  return (
                    <td key={d} className="px-1.5 py-2 text-center">
                      <select
                        disabled={!canEdit}
                        value={val}
                        onChange={(e) => setRosterShift(emp.id, d, e.target.value)}
                        className={`rounded-lg border px-1.5 py-1 text-[10.5px] ${
                          hasConflict
                            ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]'
                            : val === 'OFF'
                            ? 'border-[#EDEDED] bg-[#F4F4F4] text-[#6E6E6E]'
                            : 'border-[#E5E5E5] bg-white text-[#0D0D0D]'
                        }`}
                      >
                        {shiftTemplates.map((t) => (
                          <option key={t.id} value={t.id}>{t.name.split(' ')[0]}</option>
                        ))}
                        <option value="OFF">Off</option>
                      </select>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
