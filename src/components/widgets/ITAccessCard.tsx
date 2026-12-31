import { Laptop, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { ROLE_META, useHarchiq } from '../../data/harchiqStore'
import type { UserRole } from '../../types/hrms'

const PRIVILEGED_ROLES: UserRole[] = ['hr-admin', 'executive', 'manager', 'it-admin']

export default function ITAccessCard() {
  const { role, employees, accessRequests, updateAccessRequest } = useHarchiq()
  const isItAdmin = role === 'it-admin'
  const [roleChoices, setRoleChoices] = useState<Record<string, UserRole>>({})
  const [banner, setBanner] = useState<string | null>(null)

  const handleApprove = (id: string, name: string) => {
    const chosenRole: UserRole = roleChoices[id] ?? 'employee'
    updateAccessRequest(id, 'Approved', chosenRole)
    if (PRIVILEGED_ROLES.includes(chosenRole)) {
      setBanner(
        `Privileged role (${ROLE_META[chosenRole].label}) explicitly assigned to ${name} and logged for audit.`
      )
    } else {
      setBanner(`Approved standard ${ROLE_META[chosenRole].label} access for ${name}.`)
    }
    setTimeout(() => setBanner(null), 4000)
  }

  return (
    <div className="animate-harchiq-rise space-y-3">
      {banner && (
        <div className="flex items-center gap-2 rounded-xl border border-[#DBEAFE] bg-[#EFF6FF] px-3.5 py-2.5 text-[12px] text-[#1D4ED8]">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{banner}</span>
        </div>
      )}

      {/* Pending SSO Access Requests */}
      <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between border-b border-[#EDEDED] px-4 py-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0D0D0D]" strokeWidth={1.75} />
            <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
              SSO Access Requests
            </h3>
          </div>
          {!isItAdmin && (
            <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[11px] text-[#6E6E6E]">
              Read-only view
            </span>
          )}
        </div>

        <div className="divide-y divide-[#F4F4F4]">
          {accessRequests.map((req) => (
            <div
              key={req.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[12px]"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-[#0D0D0D]">{req.name}</span>
                  <span className="text-[11px] text-[#6E6E6E]">{req.email}</span>
                  {req.assignedRole === 'pending-readonly' && req.status === 'Pending' && (
                    <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[10px] font-medium text-[#B45309]">
                      Unassigned — Safe Default
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[11px] text-[#6E6E6E]">
                  {req.provider} · {req.device} · {req.requestedNote}
                </div>
              </div>

              {isItAdmin && req.status === 'Pending' ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    value={roleChoices[req.id] ?? 'employee'}
                    onChange={(e) =>
                      setRoleChoices((prev) => ({
                        ...prev,
                        [req.id]: e.target.value as UserRole,
                      }))
                    }
                    className="rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] text-[#0D0D0D] focus:border-[#171717] focus:outline-none"
                  >
                    <option value="employee">Employee (Safe)</option>
                    <option value="manager">Manager (Privileged)</option>
                    <option value="hr-admin">HR Admin (Privileged)</option>
                    <option value="executive">Executive (Privileged)</option>
                    <option value="it-admin">IT Admin (Privileged)</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleApprove(req.id, req.name)}
                    className="rounded-full bg-[#171717] px-3 py-1 text-[11px] font-medium text-white hover:opacity-90"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateAccessRequest(req.id, 'Revoked', 'pending-readonly')}
                    className="rounded-full border border-[#E5E5E5] bg-white px-2.5 py-1 text-[11px] font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                  >
                    Revoke
                  </button>
                </div>
              ) : (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    req.status === 'Approved'
                      ? 'bg-[#F0FDF4] text-[#15803D]'
                      : req.status === 'Revoked'
                      ? 'bg-[#FEF2F2] text-[#DC2626]'
                      : 'bg-[#F4F4F4] text-[#525252]'
                  }`}
                >
                  {req.status}
                  {req.assignedRole !== 'pending-readonly'
                    ? ` · ${ROLE_META[req.assignedRole].label}`
                    : ''}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Assigned Laptop Inventory */}
      <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-2 border-b border-[#EDEDED] px-4 py-3">
          <Laptop className="h-4 w-4 text-[#0D0D0D]" strokeWidth={1.75} />
          <h4 className="text-[13px] font-semibold text-[#0D0D0D]">
            Assigned Laptops & Devices ({employees.length})
          </h4>
        </div>
        <div className="harchiq-scroll grid max-h-[200px] grid-cols-1 gap-px overflow-y-auto bg-[#F4F4F4] sm:grid-cols-2">
          {employees.slice(0, 10).map((emp) => (
            <div key={emp.id} className="bg-white px-4 py-2.5 text-[12px]">
              <div className="font-medium text-[#0D0D0D]">{emp.laptopAsset ?? 'Unassigned'}</div>
              <div className="text-[11px] text-[#6E6E6E]">
                {emp.name} · {emp.location}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
