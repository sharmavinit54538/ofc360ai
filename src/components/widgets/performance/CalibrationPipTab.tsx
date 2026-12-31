import { Download, FileText } from 'lucide-react'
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
import { safeExportCsv } from '../../../lib/documentEngine'
import { build9BoxCellKey } from '../../../lib/performanceEngine'
import type { PerformanceReview } from '../../../types/hrms'

interface CalibrationPipTabProps {
  onRunPrompt: (prompt: string) => void
}

const POTENTIALS: ('High' | 'Moderate' | 'Low')[] = ['High', 'Moderate', 'Low']
const PERF_BANDS: ('Low' | 'Core' | 'High')[] = ['Low', 'Core', 'High']

export default function CalibrationPipTab({ onRunPrompt }: CalibrationPipTabProps) {
  const {
    role,
    performanceReviews,
    improvementPlans,
    calibrateReviewRating,
    upsertImprovementPlan,
    logSecurityEvent,
    getEmployeeById,
  } = useHarchiq()

  const [subView, setSubView] = useState<'calibration' | 'pip'>('calibration')
  const [editingRev, setEditingRev] = useState<PerformanceReview | null>(null)
  const [newRating, setNewRating] = useState(4)
  const [newPotential, setNewPotential] = useState<'Low' | 'Moderate' | 'High'>('High')
  const [reason, setReason] = useState('')

  const canCalibrate = role === 'hr-admin' || role === 'executive'
  const q4Reviews = useMemo(
    () => performanceReviews.filter((r) => r.cycleId === 'CYC-2026-Q4'),
    [performanceReviews]
  )

  const distributionData = useMemo(() => {
    const counts = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 }
    q4Reviews.forEach((r) => {
      const band = String(Math.round(r.calibratedRating ?? r.goalScoreAuto)) as keyof typeof counts
      if (counts[band] !== undefined) counts[band] += 1
    })
    return Object.entries(counts).map(([rating, count]) => ({ rating: `${rating}★`, count }))
  }, [q4Reviews])

  const handleExport = () => {
    safeExportCsv(
      'harchiq-calibration-summary.csv',
      ['Employee', 'Status', 'Goal Score', 'Calibrated Rating', 'Potential'],
      q4Reviews.map((r) => [
        getEmployeeById(r.employeeId)?.name ?? r.employeeId,
        r.status,
        r.goalScoreAuto,
        r.calibratedRating ?? '',
        r.potentialLevel ?? '',
      ])
    )
    logSecurityEvent('Calibration Summary Exported', `Exported ${q4Reviews.length} review rows.`)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-fit rounded-full bg-[#F4F4F4] p-0.5">
          <button type="button" onClick={() => setSubView('calibration')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'calibration' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
            Calibration & 9-Box
          </button>
          <button type="button" onClick={() => setSubView('pip')} className={`rounded-full px-3 py-1.5 text-[11px] font-medium ${subView === 'pip' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'}`}>
            Coaching / PIP ({improvementPlans.length})
          </button>
        </div>
        {subView === 'calibration' && canCalibrate && (
          <button type="button" onClick={handleExport} className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px] font-medium">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        )}
      </div>

      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] text-[#B45309]">
        Discussion aid only — no forced quotas or automated rating penalties. Document objective rationale for any calibration change.
      </div>

      {subView === 'calibration' ? (
        <div className="space-y-4">
          {/* Distribution Chart */}
          <div className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <div className="mb-2 text-[12.5px] font-semibold text-[#0D0D0D]">Rating Distribution (Q4 2026)</div>
            <div className="h-[200px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distributionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" vertical={false} />
                  <XAxis dataKey="rating" tick={{ fontSize: 11, fill: '#6E6E6E' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6E6E' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1A63DB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 3x3 9-Box Grid */}
          <div className="overflow-x-auto">
            <div className="min-w-[540px] space-y-1.5">
              <div className="grid grid-cols-4 gap-1.5 text-[10.5px] font-medium text-[#6E6E6E]">
                <div />
                <div className="text-center">Developing (&lt;3.0)</div>
                <div className="text-center">Core (3.0–3.9)</div>
                <div className="text-center">High (4.0+)</div>
              </div>
              {POTENTIALS.map((pot) => (
                <div key={pot} className="grid grid-cols-4 gap-1.5">
                  <div className="flex items-center justify-end pr-2 text-[11px] font-medium text-[#525252]">
                    {pot} Growth
                  </div>
                  {PERF_BANDS.map((perf) => {
                    const cellKey = `${pot}-${perf}`
                    const items = q4Reviews.filter(
                      (r) =>
                        build9BoxCellKey(
                          r.calibratedRating ?? r.goalScoreAuto,
                          r.potentialLevel ?? 'Moderate'
                        ) === cellKey
                    )
                    return (
                      <div key={cellKey} className="min-h-[76px] rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-2">
                        <div className="flex flex-wrap gap-1">
                          {items.map((r) => {
                            const emp = getEmployeeById(r.employeeId)
                            return (
                              <button
                                key={r.id}
                                type="button"
                                onClick={() => {
                                  if (!canCalibrate) return
                                  setEditingRev(r)
                                  setNewRating(r.calibratedRating ?? r.goalScoreAuto)
                                  setNewPotential(r.potentialLevel ?? 'Moderate')
                                  setReason('')
                                }}
                                className="rounded-full bg-white px-2 py-0.5 text-[10.5px] font-medium text-[#0D0D0D] ring-1 ring-[#E5E5E5] hover:ring-[#0D0D0D]"
                              >
                                {emp?.name.split(' ')[0] ?? r.employeeId}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {improvementPlans.map((plan) => {
            const emp = getEmployeeById(plan.employeeId)
            return (
              <div key={plan.id} className="space-y-3 rounded-2xl border border-[#E5E5E5] bg-white p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-[#0D0D0D]">{emp?.name ?? plan.employeeId}</span>
                      <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-medium text-[#1A63DB]">
                        {plan.status} · {plan.durationDays}d
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-[#525252]">{plan.supportSummary}</p>
                  </div>
                  {canCalibrate && (
                    <button
                      type="button"
                      onClick={() => onRunPrompt(`Warning letter for ${emp?.name ?? ''}`)}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] px-3 py-1 text-[11px] font-medium"
                    >
                      <FileText className="h-3 w-3" /> Draft Formal Notice →
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  {plan.milestones.map((ms) => (
                    <div key={ms.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAFAFA] px-3 py-2 text-[11.5px]">
                      <div>
                        <strong className="text-[#0D0D0D]">{ms.area}:</strong>{' '}
                        <span className="text-[#404040]">{ms.measurableGoal}</span>
                      </div>
                      <select
                        value={ms.status}
                        disabled={!canCalibrate && role !== 'manager'}
                        onChange={(e) =>
                          upsertImprovementPlan({
                            ...plan,
                            milestones: plan.milestones.map((m) =>
                              m.id === ms.id ? { ...m, status: e.target.value as typeof ms.status } : m
                            ),
                          })
                        }
                        className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-0.5 text-[10.5px]"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Met">Met</option>
                        <option value="Needs Focus">Needs Focus</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {editingRev && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEditingRev(null)}>
          <div className="w-full max-w-[380px] space-y-3 rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h4 className="text-[14px] font-semibold">Calibrate {getEmployeeById(editingRev.employeeId)?.name}</h4>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] text-[#6E6E6E]">
                Final Rating (1–5)
                <input type="number" min={1} max={5} step={0.1} value={newRating} onChange={(e) => setNewRating(parseFloat(e.target.value) || 3)} className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-2.5 py-1.5 text-base sm:text-[12px]" />
              </label>
              <label className="text-[11px] text-[#6E6E6E]">
                Growth Potential
                <select value={newPotential} onChange={(e) => setNewPotential(e.target.value as typeof newPotential)} className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2 py-1.5 text-base sm:text-[12px]">
                  <option value="High">High</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Low">Low</option>
                </select>
              </label>
            </div>
            <input placeholder="Objective rationale (required)" value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingRev(null)} className="rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[12px]">Cancel</button>
              <button
                type="button"
                disabled={!reason.trim()}
                onClick={() => {
                  calibrateReviewRating(editingRev.id, newRating, newPotential, reason.trim())
                  setEditingRev(null)
                }}
                className="rounded-full bg-[#1A63DB] px-4 py-1.5 text-[12px] font-medium text-white disabled:opacity-40"
              >
                Save Calibration
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
