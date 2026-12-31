import { Check, FileText, Printer } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeClearanceProgress } from '../../../lib/offboardingEngine'
import type { ClearanceDepartment } from '../../../types/hrms'
import NoDuesPrintModal from './NoDuesPrintModal'

interface ClearancesKtTabProps {
  selectedExitId: string
  onSelectExitId: (id: string) => void
  onRunPrompt: (prompt: string) => void
}

const DEPARTMENTS: ClearanceDepartment[] = [
  'IT & Security',
  'Assets',
  'Manager / KT',
  'Finance',
  'HR & Admin',
]

export default function ClearancesKtTab({
  selectedExitId,
  onSelectExitId,
  onRunPrompt,
}: ClearancesKtTabProps) {
  const {
    role,
    employees,
    exitCases,
    clearanceTasks,
    updateClearanceTask,
    reassignDirectReports,
    completeExitAndArchive,
    getEmployeeById,
  } = useHarchiq()

  const [newManagerId, setNewManagerId] = useState('')
  const [printOpen, setPrintOpen] = useState(false)

  const activeCase = exitCases.find((c) => c.id === selectedExitId) ?? exitCases[0]
  const emp = activeCase ? getEmployeeById(activeCase.employeeId) : undefined
  const tasks = useMemo(
    () => (activeCase ? clearanceTasks.filter((t) => t.exitCaseId === activeCase.id) : []),
    [clearanceTasks, activeCase]
  )
  const progress = useMemo(() => computeClearanceProgress(tasks), [tasks])

  const directReports = useMemo(
    () => (emp ? employees.filter((e) => e.managerId === emp.id) : []),
    [employees, emp]
  )

  if (!activeCase || !emp) {
    return <div className="p-6 text-center text-[12px] text-[#6E6E6E]">No active exit case selected.</div>
  }

  const canCompleteExit =
    role === 'hr-admin' &&
    progress.blockingCount === 0 &&
    activeCase.status !== 'Exited / Alumni'

  return (
    <div className="space-y-4 p-4">
      {/* Selector & Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-3.5">
        <div className="space-y-0.5">
          <select
            value={activeCase.id}
            onChange={(e) => onSelectExitId(e.target.value)}
            className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-base sm:text-[12.5px] font-semibold"
          >
            {exitCases.map((c) => (
              <option key={c.id} value={c.id}>
                {getEmployeeById(c.employeeId)?.name ?? c.employeeId} ({c.status})
              </option>
            ))}
          </select>
          <div className="text-[11px] text-[#6E6E6E]">
            Readiness: <strong className="text-[#0D0D0D]">{progress.mandatoryDone}/{progress.mandatoryTotal} mandatory</strong> · LWD: {activeCase.approvedLastWorkingDay ?? activeCase.proposedLastWorkingDay}
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setPrintOpen(true)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-medium"
          >
            <Printer className="h-3 w-3" /> No-Dues PDF
          </button>
          <button
            type="button"
            onClick={() => onRunPrompt('Final settlement')}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-medium"
          >
            FnF Settlement →
          </button>
          <button
            type="button"
            onClick={() => onRunPrompt(`Relieving letter for ${emp.name}`)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1.5 text-[11px] font-medium"
          >
            <FileText className="h-3 w-3" /> Relieving Letter →
          </button>
          {role === 'hr-admin' && (
            <button
              type="button"
              disabled={!canCompleteExit}
              onClick={() => completeExitAndArchive(activeCase.id)}
              className="inline-flex items-center gap-1 rounded-full bg-[#15803D] px-3.5 py-1.5 text-[11px] font-medium text-white disabled:opacity-40"
            >
              <Check className="h-3 w-3" /> Complete Exit
            </button>
          )}
        </div>
      </div>

      {/* Team Reassignment Prompt if Direct Reports Exist */}
      {directReports.length > 0 && role === 'hr-admin' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-[12px]">
          <span className="text-[#B45309]">
            {emp.name} manages <strong>{directReports.length}</strong> direct report(s). Reassign before finalizing exit:
          </span>
          <div className="flex items-center gap-1.5">
            <select
              value={newManagerId}
              onChange={(e) => setNewManagerId(e.target.value)}
              className="rounded-lg border border-[#FDE68A] bg-white px-2.5 py-1 text-[11.5px]"
            >
              <option value="">Select new manager</option>
              {employees
                .filter((e) => e.id !== emp.id)
                .map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
            </select>
            <button
              type="button"
              disabled={!newManagerId}
              onClick={() => reassignDirectReports(emp.id, newManagerId)}
              className="rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white disabled:opacity-40"
            >
              Reassign
            </button>
          </div>
        </div>
      )}

      {/* 5 Department Clearance Sections */}
      <div className="space-y-3">
        {DEPARTMENTS.map((dept) => {
          const dTasks = tasks.filter((t) => t.department === dept)
          if (dTasks.length === 0) return null
          return (
            <div key={dept} className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white">
              <div className="flex items-center justify-between border-b border-[#EDEDED] bg-[#FAFAFA] px-4 py-2 text-[12px] font-semibold text-[#0D0D0D]">
                <span>{dept}</span>
                <span className="text-[11px] font-medium text-[#6E6E6E]">
                  {progress.byDepartment[dept].done}/{progress.byDepartment[dept].total}
                </span>
              </div>
              <div className="divide-y divide-[#F4F4F4]">
                {dTasks.map((t) => {
                  const canSign = role === 'hr-admin' || role === t.ownerRole
                  return (
                    <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                          <span className="font-medium text-[#0D0D0D]">{t.title}</span>
                          {t.mandatory && (
                            <span className="rounded bg-[#F4F4F4] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#525252]">
                              Mandatory
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#6E6E6E]">{t.description}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                            t.status === 'Completed' || t.status === 'Waived'
                              ? 'bg-[#F0FDF4] text-[#15803D]'
                              : 'bg-[#FFFBEB] text-[#B45309]'
                          }`}
                        >
                          {t.status}
                        </span>
                        {canSign && t.status !== 'Completed' && t.status !== 'Waived' && (
                          <button
                            type="button"
                            onClick={() => updateClearanceTask(t.id, { status: 'Completed' })}
                            className="rounded-full bg-[#0D0D0D] px-2.5 py-1 text-[10.5px] font-medium text-white"
                          >
                            Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {printOpen && (
        <NoDuesPrintModal
          exitCase={activeCase}
          employee={emp}
          tasks={tasks}
          onClose={() => setPrintOpen(false)}
        />
      )}
    </div>
  )
}
