import { useMemo } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'

export default function BreakStatusCard({ query }: { query?: string }) {
  const { role, currentUser, breakLogs } = useHarchiq()
  const todayIso = new Date().toISOString().slice(0, 10)
  const canViewAll = role === 'hr-admin' || role === 'executive' || role === 'manager'

  const scopedLogs = useMemo(() => {
    const todayLogs = breakLogs.filter((b) => b.date === todayIso)
    const base = canViewAll ? todayLogs : todayLogs.filter((b) => b.employeeId === currentUser.id)
    if (!query?.trim()) return base
    const q = query.trim().toLowerCase()
    return base.filter(
      (b) =>
        b.employeeName.toLowerCase().includes(q) ||
        b.employeeId.toLowerCase().includes(q)
    )
  }, [breakLogs, todayIso, canViewAll, currentUser.id, query])

  const activeBreaks = scopedLogs.filter((b) => !b.endTime)

  const formatElapsed = (startIso: string) => {
    const mins = Math.max(0, Math.floor((Date.now() - new Date(startIso).getTime()) / 60000))
    return `${mins} min`
  }

  return (
    <div className="animate-harchiq-rise w-full space-y-3 text-[13.5px] text-[#0D0D0D]">
      <p>
        {activeBreaks.length === 0
          ? query?.trim()
            ? `${query.trim()} is not currently on break.`
            : canViewAll
              ? 'No one is currently on break.'
              : 'You are not currently on break.'
          : `${activeBreaks.length} ${activeBreaks.length === 1 ? 'person is' : 'people are'} currently on break.`}
      </p>

      {scopedLogs.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E5E5E5] text-[12px] font-medium text-[#6E6E6E]">
                <th className="py-2 pr-4 font-medium">Employee</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 pr-4 font-medium">Type</th>
                <th className="py-2 pr-4 font-medium">Started</th>
                <th className="py-2 pr-4 font-medium">Ended</th>
                <th className="py-2 font-medium">Duration</th>
              </tr>
            </thead>
            <tbody>
              {scopedLogs.map((log) => {
                const isActive = !log.endTime
                return (
                  <tr key={log.id} className="border-b border-[#EDEDED]">
                    <td className="py-2.5 pr-4 font-medium">{log.employeeName}</td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={
                          isActive
                            ? 'font-medium text-[#B45309]'
                            : 'text-[#6E6E6E]'
                        }
                      >
                        {isActive ? 'On Break' : 'Back at Work'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-[#525252]">{log.breakType}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-[#525252]">{log.startTime}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-[#525252]">
                      {log.endTime ?? '—'}
                    </td>
                    <td className="py-2.5 tabular-nums text-[#525252]">
                      {isActive
                        ? formatElapsed(log.startIso)
                        : `${log.durationMinutes ?? 1} min`}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
