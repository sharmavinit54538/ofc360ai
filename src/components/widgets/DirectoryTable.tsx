import { getInitials, useHarchiq } from '../../data/harchiqStore'

interface DirectoryTableProps {
  onRunPrompt: (prompt: string) => void
}

export default function DirectoryTable({ onRunPrompt }: DirectoryTableProps) {
  const { employees } = useHarchiq()
  const filtered = employees

  return (
    <div className="animate-harchiq-rise overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      {/* Mobile Stacked Cards (<640px) */}
      <div className="harchiq-scroll max-h-[420px] divide-y divide-[#F4F4F4] overflow-y-auto sm:hidden">
        {filtered.map((emp) => (
          <button
            key={emp.id}
            type="button"
            onClick={() => onRunPrompt(`Search ${emp.id}`)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors active:bg-[#FAFAFA]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F4F4] text-[11px] font-semibold text-[#171717]">
                {getInitials(emp.name)}
              </span>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-[#0D0D0D]">
                  {emp.name}
                </div>
                <div className="truncate text-[11px] text-[#6E6E6E]">
                  {emp.designation} · {emp.department}
                </div>
                <div className="truncate text-[11px] text-[#8E8E8E]">
                  {emp.id} · {emp.location}
                </div>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                emp.status === 'Active'
                  ? 'bg-[#F0FDF4] text-[#15803D]'
                  : emp.status === 'On Leave'
                  ? 'bg-[#FFFBEB] text-[#B45309]'
                  : 'bg-[#EFF6FF] text-[#1D4ED8]'
              }`}
            >
              {emp.status}
            </span>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="px-4 py-8 text-center text-[13px] text-[#6E6E6E]">
            No employees found yet.
          </div>
        )}
      </div>

      {/* Desktop Table (>=640px) */}
      <div className="harchiq-scroll hidden max-h-[360px] overflow-auto sm:block">
        <table className="w-full border-collapse text-left text-[12px]">
          <thead className="sticky top-0 bg-[#FAFAFA] text-[11px] font-medium text-[#6E6E6E]">
            <tr className="border-b border-[#EDEDED]">
              <th className="px-4 py-2.5">Employee</th>
              <th className="px-3 py-2.5">Department</th>
              <th className="hidden px-3 py-2.5 sm:table-cell">Location</th>
              <th className="px-4 py-2.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((emp) => (
              <tr
                key={emp.id}
                onClick={() => onRunPrompt(`Search ${emp.id}`)}
                className="cursor-pointer border-b border-[#F4F4F4] transition-colors last:border-b-0 hover:bg-[#FAFAFA]"
              >
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F4F4F4] text-[10px] font-semibold text-[#171717]">
                      {getInitials(emp.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[#0D0D0D]">
                        {emp.name}
                      </div>
                      <div className="truncate text-[11px] text-[#6E6E6E]">
                        {emp.designation} · {emp.id}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-[#525252]">{emp.department}</td>
                <td className="hidden px-3 py-2.5 text-[#6E6E6E] sm:table-cell">
                  {emp.location}
                </td>
                <td className="px-4 py-2.5 text-right">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      emp.status === 'Active'
                        ? 'bg-[#F0FDF4] text-[#15803D]'
                        : emp.status === 'On Leave'
                        ? 'bg-[#FFFBEB] text-[#B45309]'
                        : 'bg-[#EFF6FF] text-[#1D4ED8]'
                    }`}
                  >
                    {emp.status}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-[#6E6E6E]">
                  No employees found yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
