import { Calendar, Download, Lock, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { downloadOneOnOneIcs } from '../../../lib/performanceEngine'

export default function OneOnOnesTab() {
  const {
    currentUser,
    employees,
    oneOnOnes,
    scheduleOneOnOne,
    updateOneOnOne,
    getEmployeeById,
  } = useHarchiq()

  const visibleMeetings = useMemo(
    () =>
      oneOnOnes.filter(
        (m) => m.managerId === currentUser.id || m.employeeId === currentUser.id
      ),
    [oneOnOnes, currentUser.id]
  )

  const [selectedId, setSelectedId] = useState<string | null>(visibleMeetings[0]?.id ?? oneOnOnes[0]?.id ?? null)
  const [newAgenda, setNewAgenda] = useState('')
  const [newAction, setNewAction] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [pairId, setPairId] = useState(employees.find((e) => e.id !== currentUser.id)?.id ?? '')
  const [meetingTitle, setMeetingTitle] = useState('Bi-weekly Check-in')

  const selected = oneOnOnes.find((m) => m.id === selectedId) ?? visibleMeetings[0] ?? oneOnOnes[0]
  const isManagerOfSelected = selected ? selected.managerId === currentUser.id : false

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-[#6E6E6E]">
          {visibleMeetings.length || oneOnOnes.length} 1:1 check-ins
        </span>
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1.5 text-[11.5px] font-medium text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Schedule 1:1
        </button>
      </div>

      {showNew && (
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3">
          <input value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} className="flex-1 min-w-[160px] rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]" />
          <select value={pairId} onChange={(e) => setPairId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
            {employees.filter((e) => e.id !== currentUser.id).map((e) => (
              <option key={e.id} value={e.id}>{e.name}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              const dt = new Date()
              dt.setDate(dt.getDate() + 3)
              dt.setHours(11, 0, 0, 0)
              scheduleOneOnOne({
                managerId: currentUser.id,
                employeeId: pairId,
                title: meetingTitle || '1:1 Check-in',
                scheduledAt: dt.toISOString(),
                durationMinutes: 30,
                status: 'Scheduled',
                sharedAgenda: [],
                actionItems: [],
              })
              setShowNew(false)
            }}
            className="rounded-full bg-[#0D0D0D] px-4 py-1.5 text-[12px] font-medium text-white"
          >
            Add
          </button>
        </div>
      )}

      {selected && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Meeting List */}
          <div className="space-y-2 lg:col-span-4">
            {(visibleMeetings.length > 0 ? visibleMeetings : oneOnOnes).map((m) => {
              const active = m.id === selected.id
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    active ? 'border-[#0D0D0D] bg-[#FAFAFA]' : 'border-[#E5E5E5] bg-white hover:bg-[#FAFAFA]'
                  }`}
                >
                  <div className="text-[12.5px] font-semibold text-[#0D0D0D]">{m.title}</div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#6E6E6E]">
                    <Calendar className="h-3 w-3" />
                    {new Date(m.scheduledAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} · {m.status}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Detail Panel */}
          <div className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-white p-4 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EDEDED] pb-2.5">
              <div>
                <h4 className="text-[14px] font-semibold text-[#0D0D0D]">{selected.title}</h4>
                <p className="text-[11px] text-[#6E6E6E]">
                  {getEmployeeById(selected.managerId)?.name} ↔ {getEmployeeById(selected.employeeId)?.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  downloadOneOnOneIcs(
                    selected,
                    getEmployeeById(selected.managerId),
                    getEmployeeById(selected.employeeId)
                  )
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-2.5 py-1 text-[11px] font-medium"
              >
                <Download className="h-3 w-3" /> .ics
              </button>
            </div>

            {/* Shared Agenda */}
            <div className="space-y-1.5">
              <div className="text-[11.5px] font-semibold text-[#0D0D0D]">Shared Agenda</div>
              {selected.sharedAgenda.map((item) => (
                <label key={item.id} className="flex items-center gap-2 rounded-lg bg-[#FAFAFA] px-3 py-1.5 text-[12px]">
                  <input
                    type="checkbox"
                    checked={item.resolved}
                    onChange={() =>
                      updateOneOnOne(selected.id, {
                        sharedAgenda: selected.sharedAgenda.map((a) =>
                          a.id === item.id ? { ...a, resolved: !a.resolved } : a
                        ),
                      })
                    }
                    className="accent-[#0D0D0D]"
                  />
                  <span className={item.resolved ? 'text-[#8E8E8E] line-through' : 'text-[#0D0D0D]'}>{item.text}</span>
                </label>
              ))}
              <div className="flex gap-2">
                <input
                  placeholder="Add talking point..."
                  value={newAgenda}
                  onChange={(e) => setNewAgenda(e.target.value)}
                  className="flex-1 rounded-lg border border-[#E5E5E5] px-2.5 py-1.5 text-base sm:text-[12px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newAgenda.trim()) return
                    updateOneOnOne(selected.id, {
                      sharedAgenda: [
                        ...selected.sharedAgenda,
                        { id: `AG-${Date.now()}`, text: newAgenda.trim(), authorName: currentUser.name, resolved: false },
                      ],
                    })
                    setNewAgenda('')
                  }}
                  className="rounded-full bg-[#0D0D0D] px-3 py-1 text-[11px] font-medium text-white"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Action Items */}
            <div className="space-y-1.5 border-t border-[#F4F4F4] pt-2.5">
              <div className="text-[11.5px] font-semibold text-[#0D0D0D]">Action Items</div>
              {selected.actionItems.map((act) => (
                <label key={act.id} className="flex items-center justify-between gap-2 rounded-lg bg-[#FAFAFA] px-3 py-1.5 text-[12px]">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={act.done}
                      onChange={() =>
                        updateOneOnOne(selected.id, {
                          actionItems: selected.actionItems.map((x) =>
                            x.id === act.id ? { ...x, done: !x.done } : x
                          ),
                        })
                      }
                      className="accent-[#0D0D0D]"
                    />
                    <span className={act.done ? 'text-[#8E8E8E] line-through' : 'text-[#0D0D0D]'}>{act.text}</span>
                  </span>
                  <span className="text-[10.5px] text-[#6E6E6E]">{act.owner} · {act.dueDate}</span>
                </label>
              ))}
              <div className="flex gap-2">
                <input
                  placeholder="Add action item..."
                  value={newAction}
                  onChange={(e) => setNewAction(e.target.value)}
                  className="flex-1 rounded-lg border border-[#E5E5E5] px-2.5 py-1.5 text-base sm:text-[12px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newAction.trim()) return
                    updateOneOnOne(selected.id, {
                      actionItems: [
                        ...selected.actionItems,
                        { id: `AI-${Date.now()}`, text: newAction.trim(), owner: 'employee', dueDate: '2027-01-12', done: false },
                      ],
                    })
                    setNewAction('')
                  }}
                  className="rounded-full border border-[#E5E5E5] px-3 py-1 text-[11px] font-medium"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Private Manager Scratchpad — STRICTLY hidden from employees & HR */}
            {isManagerOfSelected && (
              <div className="space-y-1.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#B45309]">
                  <Lock className="h-3 w-3" /> Private Manager Scratchpad (visible only to you)
                </div>
                <textarea
                  rows={2}
                  value={selected.managerPrivateNote ?? ''}
                  onChange={(e) => updateOneOnOne(selected.id, { managerPrivateNote: e.target.value })}
                  className="w-full rounded-lg border border-[#FDE68A] bg-white px-2.5 py-1.5 text-base sm:text-[12px]"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
