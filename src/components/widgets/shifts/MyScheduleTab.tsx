import { Coffee, Save, Send } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { ROSTER_DATES_SEED } from '../../../data/shiftSeedData'
import { computeTimesheetTotals } from '../../../lib/shiftEngine'
import type { BreakType, TimesheetRow } from '../../../types/hrms'

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function MyScheduleTab() {
  const {
    currentUser,
    shiftTemplates,
    projects,
    roster,
    weeklyTimesheets,
    breakLogs,
    startBreak,
    endBreak,
    upsertWeeklyTimesheet,
  } = useHarchiq()

  const [breakType, setBreakType] = useState<BreakType>('Short Break')
  const [notice, setNotice] = useState<string | null>(null)

  const activeBreak = useMemo(
    () => breakLogs.find((b) => b.employeeId === currentUser.id && !b.endTime) ?? null,
    [breakLogs, currentUser.id]
  )
  const lastCompletedBreak = useMemo(
    () => breakLogs.find((b) => b.employeeId === currentUser.id && !!b.endTime) ?? null,
    [breakLogs, currentUser.id]
  )
  const onBreak = Boolean(activeBreak)

  const existingTs = useMemo(
    () => weeklyTimesheets.find((t) => t.employeeId === currentUser.id) ?? null,
    [weeklyTimesheets, currentUser.id]
  )

  const [rows, setRows] = useState<TimesheetRow[]>(
    existingTs?.rows ?? [
      {
        id: 'row-new-1',
        projectId: projects[0]?.id ?? 'PRJ-1',
        taskLabel: 'Core sprint work',
        billable: false,
        hoursMonSun: [8, 8, 8, 8, 8, 0, 0],
      },
    ]
  )

  const totals = useMemo(
    () =>
      computeTimesheetTotals({
        id: existingTs?.id ?? 'draft',
        employeeId: currentUser.id,
        weekStart: '2026-12-28',
        status: existingTs?.status ?? 'Draft',
        rows,
      }),
    [rows, existingTs, currentUser.id]
  )

  const updateHour = (rowIdx: number, dayIdx: number, val: number) => {
    setRows((prev) =>
      prev.map((r, i) => {
        if (i !== rowIdx) return r
        const nextHours = [...r.hoursMonSun] as TimesheetRow['hoursMonSun']
        nextHours[dayIdx] = Math.max(0, Math.min(16, val))
        return { ...r, hoursMonSun: nextHours }
      })
    )
  }

  const handleSave = (status: 'Draft' | 'Submitted') => {
    upsertWeeklyTimesheet({
      id: existingTs?.id ?? `TS-${currentUser.id}`,
      employeeId: currentUser.id,
      weekStart: '2026-12-28',
      status,
      rows,
      submittedAt: status === 'Submitted' ? new Date().toISOString().slice(0, 10) : undefined,
    })
    setNotice(status === 'Submitted' ? 'Weekly timesheet submitted for review.' : 'Draft saved.')
    setTimeout(() => setNotice(null), 2400)
  }

  return (
    <div className="space-y-4 p-4">
      {/* Live Break Tracker */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] px-4 py-3">
        <div>
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0D0D0D]">
            <Coffee className="h-4 w-4 text-[#1A63DB]" />
            Break Status: {onBreak ? `On ${activeBreak?.breakType}` : 'Working'}
          </div>
          {activeBreak ? (
            <div className="mt-0.5 text-[11px] text-[#6E6E6E]">
              Started {activeBreak.breakType} at {activeBreak.startTime} (visible to HR)
            </div>
          ) : lastCompletedBreak ? (
            <div className="mt-0.5 text-[11px] text-[#6E6E6E]">
              Last break ended at {lastCompletedBreak.endTime} ({lastCompletedBreak.durationMinutes ?? 1} min)
            </div>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {!onBreak && (
            <select
              value={breakType}
              onChange={(e) => setBreakType(e.target.value as BreakType)}
              className="rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-[11.5px] text-[#0D0D0D]"
            >
              <option value="Short Break">Short Break</option>
              <option value="Tea">Tea</option>
              <option value="Lunch">Lunch</option>
            </select>
          )}
          <button
            type="button"
            onClick={() => {
              if (onBreak) endBreak(currentUser.id)
              else startBreak(currentUser.id, breakType)
            }}
            className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-medium ${
              onBreak ? 'bg-[#0D0D0D] text-white' : 'border border-[#E5E5E5] bg-white text-[#0D0D0D]'
            }`}
          >
            {onBreak ? 'End Break' : 'Start Break'}
          </button>
        </div>
      </div>

      {/* My Week Shift Cards */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {ROSTER_DATES_SEED.map((date, idx) => {
          const assign = roster.find((r) => r.employeeId === currentUser.id && r.date === date)
          const tpl = shiftTemplates.find((t) => t.id === assign?.shiftTemplateId)
          return (
            <div key={date} className="rounded-xl border border-[#E5E5E5] bg-white p-2.5 text-[11px]">
              <div className="font-semibold text-[#0D0D0D]">{DAY_LABELS[idx]} · {date.slice(8)}</div>
              <div className="mt-1 text-[#525252]">
                {assign?.shiftTemplateId === 'OFF' ? 'Weekly Off' : tpl?.name ?? 'General'}
              </div>
              {tpl && assign?.shiftTemplateId !== 'OFF' && (
                <div className="text-[10px] tabular-nums text-[#8E8E8E]">{tpl.shortLabel}</div>
              )}
            </div>
          )
        })}
      </div>

      {notice && (
        <div className="rounded-xl border border-[#DCFCE7] bg-[#F0FDF4] px-3 py-2 text-[12px] text-[#15803D]">
          {notice}
        </div>
      )}

      {/* Weekly Project Timesheet */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[13px] font-semibold text-[#0D0D0D]">
            Weekly Timesheet (Total: {totals.total}h · Billable: {totals.billable}h)
            {totals.overtimeHours > 0 && (
              <span className="ml-2 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10.5px] font-medium text-[#B45309]">
                +{totals.overtimeHours}h OT
              </span>
            )}
          </div>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => handleSave('Draft')} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px] font-medium">
              <Save className="h-3.5 w-3.5" /> Save Draft
            </button>
            <button type="button" onClick={() => handleSave('Submitted')} className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[11.5px] font-medium text-white">
              <Send className="h-3.5 w-3.5" /> Submit Week
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E5E5E5]">
          <table className="w-full min-w-[660px] text-left text-[11.5px]">
            <thead className="bg-[#FAFAFA] text-[10.5px] text-[#6E6E6E]">
              <tr>
                <th className="px-3 py-2 font-medium">Project / Task</th>
                <th className="px-2 py-2 text-center font-medium">Billable</th>
                {DAY_LABELS.map((d) => (
                  <th key={d} className="px-1.5 py-2 text-center font-medium">{d}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDEDED]">
              {rows.map((row, rIdx) => (
                <tr key={row.id}>
                  <td className="px-3 py-2">
                    <select
                      value={row.projectId}
                      onChange={(e) =>
                        setRows((p) =>
                          p.map((x, i) => (i === rIdx ? { ...x, projectId: e.target.value } : x))
                        )
                      }
                      className="w-full rounded border border-[#E5E5E5] bg-white px-2 py-1 text-[11.5px]"
                    >
                      {projects.map((pr) => (
                        <option key={pr.id} value={pr.id}>{pr.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-2 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={row.billable}
                      onChange={(e) =>
                        setRows((p) =>
                          p.map((x, i) => (i === rIdx ? { ...x, billable: e.target.checked } : x))
                        )
                      }
                      className="accent-[#0D0D0D]"
                    />
                  </td>
                  {row.hoursMonSun.map((h, dIdx) => (
                    <td key={dIdx} className="px-1 py-2 text-center">
                      <input
                        type="number"
                        min={0}
                        max={16}
                        value={h}
                        onChange={(e) => updateHour(rIdx, dIdx, Number(e.target.value) || 0)}
                        className="w-12 rounded border border-[#E5E5E5] py-1 text-center tabular-nums text-[11.5px]"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
