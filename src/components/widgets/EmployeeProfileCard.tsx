import { Check, Copy, Laptop, Mail, MapPin, Phone, User } from 'lucide-react'
import { useState } from 'react'
import {
  formatINR,
  getInitials,
  useHarchiq,
} from '../../data/harchiqStore'
import type { Employee } from '../../types/hrms'

interface EmployeeProfileCardProps {
  employeeIds?: string[]
  employeeId?: string
  onRunPrompt: (prompt: string) => void
}

function SingleProfile({
  emp,
  onRunPrompt,
}: {
  emp: Employee
  onRunPrompt: (prompt: string) => void
}) {
  const { role, assets, getEmployeeById } = useHarchiq()
  const assignedAssets = assets.filter((a) => a.assignedToEmployeeId === emp.id)
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null)
  const manager = getEmployeeById(emp.managerId)
  const canViewComp = role === 'hr-admin' || role === 'executive'
  const canViewMetrics = canViewComp || role === 'manager'

  const copyText = (text: string, field: 'email' | 'phone') => {
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopiedField(field)
    setTimeout(() => setCopiedField(null), 1400)
  }

  const statusTone =
    emp.status === 'Active'
      ? 'bg-[#F0FDF4] text-[#15803D] border-[#DCFCE7]'
      : emp.status === 'On Leave'
      ? 'bg-[#FFFBEB] text-[#B45309] border-[#FEF3C7]'
      : 'bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]'

  return (
    <div className="animate-harchiq-rise rounded-2xl border border-[#E5E5E5] bg-white p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#171717] text-[15px] font-semibold text-white">
            {getInitials(emp.name)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
                {emp.name}
              </h3>
              <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[11px] font-medium tabular-nums text-[#525252]">
                {emp.id}
              </span>
            </div>
            <p className="mt-0.5 text-[13px] text-[#6E6E6E]">{emp.designation}</p>
          </div>
        </div>
        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusTone}`}>
          {emp.status}
        </span>
      </div>

      {/* Key Tags */}
      <div className="mt-4 flex flex-wrap gap-2 text-[12px] text-[#525252]">
        <span className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 font-medium text-[#0D0D0D]">
          {emp.department}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1">
          <MapPin className="h-3 w-3 text-[#6E6E6E]" />
          {emp.location} · {emp.workMode}
        </span>
        {manager && (
          <button
            type="button"
            onClick={() => onRunPrompt(`Search ${manager.name}`)}
            className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 transition-colors hover:border-[#171717] hover:text-[#0D0D0D]"
          >
            <User className="h-3 w-3 text-[#6E6E6E]" />
            Reports to <span className="font-medium text-[#0D0D0D]">{manager.name}</span>
          </button>
        )}
      </div>

      {/* Contact Info */}
      <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[#EDEDED] pt-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => copyText(emp.email, 'email')}
          className="flex items-center justify-between gap-2 rounded-xl border border-[#EDEDED] px-3 py-2 text-left text-[12px] transition-colors hover:bg-[#FAFAFA]"
        >
          <span className="flex min-w-0 items-center gap-2 text-[#0D0D0D]">
            <Mail className="h-3.5 w-3.5 shrink-0 text-[#6E6E6E]" />
            <span className="break-all sm:truncate">{emp.email}</span>
          </span>
          {copiedField === 'email' ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
          ) : (
            <Copy className="h-3.5 w-3.5 shrink-0 text-[#8E8E8E]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => copyText(emp.phone, 'phone')}
          className="flex items-center justify-between gap-2 rounded-xl border border-[#EDEDED] px-3 py-2 text-left text-[12px] transition-colors hover:bg-[#FAFAFA]"
        >
          <span className="flex min-w-0 items-center gap-2 text-[#0D0D0D]">
            <Phone className="h-3.5 w-3.5 shrink-0 text-[#6E6E6E]" />
            <span className="truncate tabular-nums">{emp.phone}</span>
          </span>
          {copiedField === 'phone' ? (
            <Check className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
          ) : (
            <Copy className="h-3.5 w-3.5 shrink-0 text-[#8E8E8E]" />
          )}
        </button>
      </div>

      {/* Assigned Assets Summary */}
      {(assignedAssets.length > 0 || emp.status === 'Offboarding') && (
        <div className="mt-4 border-t border-[#EDEDED] pt-4">
          <div className="mb-2 flex items-center justify-between text-[12px]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#0D0D0D]">
              <Laptop className="h-3.5 w-3.5 text-[#6E6E6E]" />
              Assigned Assets ({assignedAssets.length})
            </span>
            {emp.status === 'Offboarding' &&
              assignedAssets.length > 0 &&
              (role === 'hr-admin' || role === 'it-admin') && (
                <button
                  type="button"
                  onClick={() => onRunPrompt('asset clearance')}
                  className="rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[10px] font-medium text-[#B45309]"
                >
                  Pending Return
                </button>
              )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {assignedAssets.map((a) => (
              <span
                key={a.id}
                className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-[11px] text-[#525252]"
              >
                {a.name} · <span className="tabular-nums text-[#8E8E8E]">{a.id}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Role-appropriate metrics */}
      {canViewMetrics && (
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EDEDED] pt-4 sm:grid-cols-4">
          <div>
            <div className="text-[11px] text-[#6E6E6E]">Joined</div>
            <div className="mt-0.5 text-[13px] font-medium tabular-nums text-[#0D0D0D]">
              {emp.joiningDate}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#6E6E6E]">Attendance</div>
            <div className="mt-0.5 text-[13px] font-medium tabular-nums text-[#0D0D0D]">
              {emp.attendanceRate}%
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#6E6E6E]">Leave Bal. (CL/SL/EL)</div>
            <div className="mt-0.5 text-[13px] font-medium tabular-nums text-[#0D0D0D]">
              {emp.leaveBalance.cl} / {emp.leaveBalance.sl} / {emp.leaveBalance.el}
            </div>
          </div>
          {canViewComp && (
            <div>
              <div className="text-[11px] text-[#6E6E6E]">Annual CTC</div>
              <div className="mt-0.5 text-[13px] font-semibold tabular-nums text-[#0D0D0D]">
                {formatINR(emp.annualCtc)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function EmployeeProfileCard({
  employeeId,
  employeeIds,
  onRunPrompt,
}: EmployeeProfileCardProps) {
  const { employees, getEmployeeById } = useHarchiq()

  if (employeeId) {
    const emp = getEmployeeById(employeeId)
    if (!emp) return null
    return <SingleProfile emp={emp} onRunPrompt={onRunPrompt} />
  }

  const list = (employeeIds ?? [])
    .map((id) => employees.find((e) => e.id === id))
    .filter((e): e is Employee => Boolean(e))

  if (list.length === 1) {
    return <SingleProfile emp={list[0]} onRunPrompt={onRunPrompt} />
  }

  return (
    <div className="animate-harchiq-rise space-y-2">
      {list.map((emp) => (
        <button
          key={emp.id}
          type="button"
          onClick={() => onRunPrompt(`Search ${emp.id}`)}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#E5E5E5] bg-white px-4 py-3 text-left shadow-[0_2px_10px_rgba(0,0,0,0.025)] transition-all hover:border-[#171717]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4F4F4] text-[12px] font-semibold text-[#171717]">
              {getInitials(emp.name)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-[13px] font-semibold text-[#0D0D0D]">
                  {emp.name}
                </span>
                <span className="text-[11px] tabular-nums text-[#6E6E6E]">
                  {emp.id}
                </span>
              </div>
              <div className="truncate text-[12px] text-[#6E6E6E]">
                {emp.designation} · {emp.department}
              </div>
            </div>
          </div>
          <span className="hidden shrink-0 rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[11px] text-[#525252] sm:inline">
            {emp.location}
          </span>
        </button>
      ))}
    </div>
  )
}
