import { Download, Plus, Wrench } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeUtilizationPct, safeExportCsv } from '../../../lib/bookingEngine'
import type { SpaceType } from '../../../types/hrms'
import AccessRestrictedCard from '../AccessRestrictedCard'

export default function ResourcesAdminTab() {
  const {
    role,
    setRole,
    workplaceResources,
    spaceBookings,
    toggleResourceMaintenance,
    addWorkplaceResource,
    logSecurityEvent,
  } = useHarchiq()

  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<SpaceType>('Hot Desk')
  const [newBranch, setNewBranch] = useState<'Jaipur HQ' | 'Bengaluru Hub'>('Jaipur HQ')
  const [newZone, setNewZone] = useState('Floor 2')

  if (role === 'employee' || role === 'manager') {
    return (
      <AccessRestrictedCard
        feature="Workplace Resource Administration"
        requiredRoles={['hr-admin', 'it-admin', 'executive']}
        onSwitchRole={setRole}
      />
    )
  }

  const utilizationPct = computeUtilizationPct(spaceBookings, workplaceResources, '2026-12-31')

  const typeCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of workplaceResources) {
      map.set(r.type, (map.get(r.type) ?? 0) + 1)
    }
    return Array.from(map.entries()).map(([type, count]) => ({
      type: type.split(' ')[0],
      count,
    }))
  }, [workplaceResources])

  const handleAdd = () => {
    if (!newName.trim()) return
    addWorkplaceResource({
      name: newName.trim(),
      type: newType,
      branch: newBranch,
      zone: newZone.trim() || 'Main Floor',
      amenities: newType === 'Parking Slot' ? ['4-Wheeler'] : ['Standard'],
    })
    setNewName('')
  }

  const handleExport = () => {
    safeExportCsv(
      ['ID', 'Name', 'Type', 'Branch', 'Zone', 'Maintenance'],
      workplaceResources.map((r) => [
        r.id,
        r.name,
        r.type,
        r.branch,
        r.zone,
        r.maintenance ? 'Yes' : 'No',
      ]),
      'ofc360-workplace-resources.csv'
    )
    logSecurityEvent('Workplace CSV Exported', `Exported ${workplaceResources.length} resources.`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[13px] font-semibold text-[#0D0D0D]">Resources & Utilization</div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3.5 text-[12px] font-medium text-[#0D0D0D]"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Total Spaces</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">
            {workplaceResources.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Utilization Today</div>
          <div className="mt-1 text-[20px] font-semibold text-[#1A63DB]">{utilizationPct}%</div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Active Bookings</div>
          <div className="mt-1 text-[20px] font-semibold text-[#15803D]">
            {spaceBookings.filter((b) => b.status !== 'Cancelled').length}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">In Maintenance</div>
          <div className="mt-1 text-[20px] font-semibold text-[#B45309]">
            {workplaceResources.filter((r) => r.maintenance).length}
          </div>
        </div>
      </div>

      {role === 'hr-admin' && (
        <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 sm:grid-cols-5">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New space name"
            className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:col-span-2 sm:text-sm"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as SpaceType)}
            className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-2 text-base sm:text-sm"
          >
            <option value="Conference Room">Conference Room</option>
            <option value="Hot Desk">Hot Desk</option>
            <option value="Parking Slot">Parking Slot</option>
          </select>
          <select
            value={newBranch}
            onChange={(e) => setNewBranch(e.target.value as 'Jaipur HQ' | 'Bengaluru Hub')}
            className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-2 text-base sm:text-sm"
          >
            <option value="Jaipur HQ">Jaipur HQ</option>
            <option value="Bengaluru Hub">Bengaluru Hub</option>
          </select>
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full bg-[#1A63DB] px-4 text-[12px] font-medium text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </button>
          <input
            type="text"
            value={newZone}
            onChange={(e) => setNewZone(e.target.value)}
            placeholder="Zone / floor"
            className="min-h-[38px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:col-span-2 sm:text-sm"
          />
        </div>
      )}

      <div className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">Spaces by Type</div>
        <div className="h-[190px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={typeCounts}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDEDED" vertical={false} />
              <XAxis dataKey="type" tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#1A63DB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="max-h-[280px] space-y-1.5 overflow-y-auto rounded-2xl border border-[#E5E5E5] bg-white p-3">
        {workplaceResources.map((r) => (
          <div
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F0F0F0] px-3 py-2 text-[12px]"
          >
            <div>
              <span className="font-semibold text-[#0D0D0D]">{r.name}</span>
              <span className="ml-2 text-[#6E6E6E]">
                {r.type} · {r.branch} · {r.zone}
              </span>
            </div>
            {(role === 'hr-admin' || role === 'it-admin') && (
              <button
                type="button"
                onClick={() => toggleResourceMaintenance(r.id)}
                className={`inline-flex min-h-[32px] items-center gap-1 rounded-full border px-3 text-[11px] font-medium ${
                  r.maintenance
                    ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                    : 'border-[#E5E5E5] bg-white text-[#404040]'
                }`}
              >
                <Wrench className="h-3 w-3" />
                {r.maintenance ? 'Under Maintenance' : 'Set Maintenance'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
