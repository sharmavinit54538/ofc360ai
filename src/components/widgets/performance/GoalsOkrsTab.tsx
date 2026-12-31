import { ChevronDown, ChevronRight, Plus, X } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { DEPARTMENTS, useHarchiq } from '../../../data/harchiqStore'
import {
  computeKeyResultProgress,
  computeObjectiveProgress,
} from '../../../lib/performanceEngine'
import type {
  DepartmentName,
  KeyResultConfidence,
  Objective,
} from '../../../types/hrms'

interface GoalsOkrsTabProps {
  initialScope?: 'my' | 'team' | 'department' | 'company'
}

export default function GoalsOkrsTab({ initialScope }: GoalsOkrsTabProps) {
  const {
    role,
    currentUser,
    employees,
    performanceCycles,
    objectives,
    keyResults,
    addObjectiveWithKr,
    checkInKeyResult,
  } = useHarchiq()

  const [cycleId, setCycleId] = useState('CYC-2026-Q4')
  const [scope, setScope] = useState<'my' | 'team' | 'department' | 'company'>(
    initialScope ?? (role === 'executive' ? 'company' : 'my')
  )
  const [viewMode, setViewMode] = useState<'cards' | 'tree'>('cards')
  const [expandedObj, setExpandedObj] = useState<string | null>('OBJ-107')
  const [checkInKrId, setCheckInKrId] = useState<string | null>(null)
  const [checkInVal, setCheckInVal] = useState('')
  const [checkInConf, setCheckInConf] = useState<KeyResultConfidence>('On Track')
  const [checkInNote, setCheckInNote] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  // New Objective form
  const [title, setTitle] = useState('')
  const [level, setLevel] = useState<Objective['level']>(role === 'hr-admin' ? 'Company' : 'Individual')
  const [dept, setDept] = useState<DepartmentName>(currentUser.department)
  const [parentId, setParentId] = useState('')
  const [krTitle, setKrTitle] = useState('')
  const [krTarget, setKrTarget] = useState('100')
  const [krType, setKrType] = useState<'Percent' | 'Number' | 'CurrencyINR' | 'Boolean'>('Percent')

  const teamIds = useMemo(
    () => new Set(employees.filter((e) => e.managerId === currentUser.id).map((e) => e.id)),
    [employees, currentUser.id]
  )

  const visibleObjectives = useMemo(() => {
    return objectives.filter((o) => {
      if (o.cycleId !== cycleId) return false
      if (scope === 'company') return true
      if (scope === 'department') return o.level === 'Company' || o.department === currentUser.department
      if (scope === 'team') return o.ownerEmployeeId === currentUser.id || (o.ownerEmployeeId ? teamIds.has(o.ownerEmployeeId) : false)
      return o.ownerEmployeeId === currentUser.id || o.level === 'Company'
    })
  }, [objectives, cycleId, scope, currentUser, teamIds])

  const handleAdd = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    addObjectiveWithKr(
      {
        cycleId,
        level,
        ownerEmployeeId: level === 'Individual' ? currentUser.id : undefined,
        department: level === 'Company' ? undefined : dept,
        parentObjectiveId: parentId || undefined,
        title: title.trim(),
        description: '',
        status: 'Active',
      },
      krTitle.trim()
        ? {
            title: krTitle.trim(),
            metricType: krType,
            startValue: 0,
            targetValue: krType === 'Boolean' ? 1 : Number(krTarget) || 100,
            currentValue: 0,
            unitLabel: krType === 'Percent' ? '%' : krType === 'CurrencyINR' ? '₹' : '',
            confidence: 'On Track',
          }
        : undefined
    )
    setTitle('')
    setKrTitle('')
    setShowAdd(false)
  }

  const badgeTone = (conf: KeyResultConfidence) => {
    if (conf === 'On Track') return 'bg-[#F0FDF4] text-[#15803D]'
    if (conf === 'At Risk') return 'bg-[#FFFBEB] text-[#B45309]'
    return 'bg-[#FEF2F2] text-[#DC2626]'
  }

  const renderObjCard = (obj: Objective, indent = false) => {
    const pct = computeObjectiveProgress(obj, keyResults)
    const krs = keyResults.filter((k) => k.objectiveId === obj.id)
    const open = expandedObj === obj.id || viewMode === 'tree'
    const parent = obj.parentObjectiveId
      ? objectives.find((p) => p.id === obj.parentObjectiveId)
      : undefined

    return (
      <div
        key={obj.id}
        className={`rounded-2xl border border-[#E5E5E5] bg-white p-4 ${indent ? 'ml-4 sm:ml-7' : ''}`}
      >
        <div
          className="flex cursor-pointer flex-wrap items-start justify-between gap-2"
          onClick={() => setExpandedObj(open && viewMode === 'cards' ? null : obj.id)}
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {viewMode === 'cards' &&
                (open ? <ChevronDown className="h-3.5 w-3.5 text-[#6E6E6E]" /> : <ChevronRight className="h-3.5 w-3.5 text-[#6E6E6E]" />)}
              <span className="rounded-full bg-[#F4F4F4] px-2 py-0.5 text-[10px] font-medium text-[#525252]">
                {obj.level}
              </span>
              <span className="text-[13px] font-semibold text-[#0D0D0D]">{obj.title}</span>
            </div>
            {parent && (
              <div className="mt-1 text-[10.5px] text-[#6E6E6E]">
                ↳ Linked to: {parent.title}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-24 overflow-hidden rounded-full bg-[#EDEDED]">
              <div className="h-full rounded-full bg-[#1A63DB]" style={{ width: `${pct}%` }} />
            </div>
            <span className="w-9 text-right text-[12px] font-semibold tabular-nums text-[#0D0D0D]">
              {pct}%
            </span>
          </div>
        </div>

        {open && krs.length > 0 && (
          <div className="mt-3 space-y-2 border-t border-[#F4F4F4] pt-3">
            {krs.map((kr) => {
              const kp = computeKeyResultProgress(kr)
              const editing = checkInKrId === kr.id
              return (
                <div key={kr.id} className="rounded-xl bg-[#FAFAFA] px-3 py-2 text-[11.5px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <span className="font-medium text-[#0D0D0D]">{kr.title}</span>
                      <span className="ml-2 tabular-nums text-[#6E6E6E]">
                        {kr.metricType === 'Boolean'
                          ? kr.currentValue >= 1 ? 'Done' : 'Pending'
                          : `${kr.currentValue} / ${kr.targetValue}${kr.unitLabel ?? ''}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${badgeTone(kr.confidence)}`}>
                        {kr.confidence}
                      </span>
                      <span className="tabular-nums font-medium text-[#0D0D0D]">{kp}%</span>
                      <button
                        type="button"
                        onClick={() => {
                          setCheckInKrId(editing ? null : kr.id)
                          setCheckInVal(String(kr.currentValue))
                          setCheckInConf(kr.confidence)
                          setCheckInNote('')
                        }}
                        className="rounded-full border border-[#E5E5E5] bg-white px-2.5 py-0.5 text-[10.5px] font-medium hover:bg-[#F4F4F4]"
                      >
                        Check In
                      </button>
                    </div>
                  </div>
                  {editing && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-[#EDEDED] pt-2">
                      <input
                        type="number"
                        step="any"
                        value={checkInVal}
                        onChange={(e) => setCheckInVal(e.target.value)}
                        className="w-24 rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 text-base sm:text-[11.5px]"
                      />
                      <select
                        value={checkInConf}
                        onChange={(e) => setCheckInConf(e.target.value as KeyResultConfidence)}
                        className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 text-base sm:text-[11.5px]"
                      >
                        <option value="On Track">On Track</option>
                        <option value="At Risk">At Risk</option>
                        <option value="Off Track">Off Track</option>
                      </select>
                      <input
                        type="text"
                        placeholder="Progress note..."
                        value={checkInNote}
                        onChange={(e) => setCheckInNote(e.target.value)}
                        className="min-w-[140px] flex-1 rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1 text-base sm:text-[11.5px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          checkInKeyResult(kr.id, Number(checkInVal) || 0, checkInConf, checkInNote)
                          setCheckInKrId(null)
                        }}
                        className="rounded-full bg-[#1A63DB] px-3 py-1 text-[11px] font-medium text-white"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4 p-4">
      {/* Controls */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={cycleId}
            onChange={(e) => setCycleId(e.target.value)}
            className="rounded-xl border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] font-medium"
          >
            {performanceCycles.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <div className="flex rounded-full bg-[#F4F4F4] p-0.5">
            {(['my', 'team', 'department', 'company'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${
                  scope === s ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
                }`}
              >
                {s === 'my' ? 'My Goals' : s}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex rounded-full bg-[#F4F4F4] p-0.5">
            {(['cards', 'tree'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setViewMode(v)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium capitalize ${
                  viewMode === v ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
                }`}
              >
                {v === 'tree' ? 'Alignment' : 'Cards'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full bg-[#1A63DB] px-3 py-1.5 text-[11.5px] font-medium text-white"
          >
            {showAdd ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            Add Objective
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="space-y-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input required placeholder="Objective title" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px] sm:col-span-2" />
            <select value={level} onChange={(e) => setLevel(e.target.value as Objective['level'])} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              <option value="Individual">Individual</option>
              <option value="Department">Department</option>
              {(role === 'hr-admin' || role === 'executive') && <option value="Company">Company</option>}
            </select>
            <select value={dept} onChange={(e) => setDept(e.target.value as DepartmentName)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px]">
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-[12px] sm:col-span-2">
              <option value="">No parent objective (optional alignment)</option>
              {objectives.filter((o) => o.cycleId === cycleId).map((o) => (
                <option key={o.id} value={o.id}>{o.level}: {o.title}</option>
              ))}
            </select>
            <input placeholder="First Key Result (optional)" value={krTitle} onChange={(e) => setKrTitle(e.target.value)} className="rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-base sm:text-[12px]" />
            <div className="flex gap-2">
              <select value={krType} onChange={(e) => setKrType(e.target.value as typeof krType)} className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1.5 text-base sm:text-[12px]">
                <option value="Percent">Percent</option>
                <option value="Number">Number</option>
                <option value="CurrencyINR">Currency ₹</option>
                <option value="Boolean">Done/Not</option>
              </select>
              {krType !== 'Boolean' && (
                <input type="number" placeholder="Target" value={krTarget} onChange={(e) => setKrTarget(e.target.value)} className="w-24 rounded-lg border border-[#E5E5E5] bg-white px-2 py-1.5 text-base sm:text-[12px]" />
              )}
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" className="rounded-full bg-[#0D0D0D] px-4 py-1.5 text-[12px] font-medium text-white">Save OKR</button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="space-y-2.5">
        {visibleObjectives.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E5E5] p-6 text-center text-[12px] text-[#6E6E6E]">
            No objectives in this cycle/scope yet.
          </div>
        ) : viewMode === 'tree' ? (
          <>
            {visibleObjectives
              .filter((o) => !o.parentObjectiveId || !visibleObjectives.some((p) => p.id === o.parentObjectiveId))
              .map((root) => (
                <div key={root.id} className="space-y-2">
                  {renderObjCard(root, false)}
                  {visibleObjectives
                    .filter((c) => c.parentObjectiveId === root.id)
                    .map((child) => renderObjCard(child, true))}
                </div>
              ))}
          </>
        ) : (
          visibleObjectives.map((obj) => renderObjCard(obj, false))
        )}
      </div>
    </div>
  )
}
