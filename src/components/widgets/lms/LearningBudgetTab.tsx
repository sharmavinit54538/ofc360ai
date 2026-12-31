import { Download, Plus } from 'lucide-react'
import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ANNUAL_LEARNING_STIPEND_CAP_INR } from '../../../data/lmsSeedData'
import { useHarchiq } from '../../../data/harchiqStore'
import { computeLearningBudgetRemaining, safeExportCsv } from '../../../lib/lmsEngine'

const DEPT_COMPLETION_DATA: Array<{ dept: string; completionPct: number }> = []

export default function LearningBudgetTab() {
  const {
    currentUser,
    role,
    stipendRequests,
    submitStipendRequest,
    updateStipendStatus,
    logSecurityEvent,
  } = useHarchiq()

  const [courseTitle, setCourseTitle] = useState('')
  const [provider, setProvider] = useState('')
  const [amount, setAmount] = useState('')

  const empId = currentUser?.id ?? 'EMP-SELF'
  const myBudget = computeLearningBudgetRemaining(
    ANNUAL_LEARNING_STIPEND_CAP_INR,
    stipendRequests,
    empId
  )

  const handleSubmit = () => {
    const amt = Number(amount) || 0
    if (!courseTitle.trim() || !provider.trim() || amt <= 0) return
    submitStipendRequest(courseTitle.trim(), provider.trim(), amt)
    setCourseTitle('')
    setProvider('')
    setAmount('')
  }

  const handleExport = () => {
    safeExportCsv(
      ['ID', 'Employee', 'Course', 'Provider', 'INR', 'Status', 'Date'],
      stipendRequests.map((r) => [
        r.id,
        r.employeeName,
        r.courseTitle,
        r.provider,
        r.amountINR,
        r.status,
        r.requestedAt,
      ]),
      'ofc360-learning-stipends.csv'
    )
    logSecurityEvent('LMS CSV Exported', `Exported ${stipendRequests.length} stipend requests.`)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Annual Stipend Cap</div>
          <div className="mt-1 text-[18px] font-semibold text-[#0D0D0D]">
            ₹{myBudget.capINR.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Approved Used</div>
          <div className="mt-1 text-[18px] font-semibold text-[#1A63DB]">
            ₹{myBudget.approvedINR.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3">
          <div className="text-[11px] text-[#15803D]">Remaining Balance</div>
          <div className="mt-1 text-[18px] font-semibold text-[#15803D]">
            ₹{myBudget.remainingINR.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Request Stipend */}
      <div className="grid grid-cols-1 gap-2 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 sm:grid-cols-5">
        <input
          type="text"
          value={courseTitle}
          onChange={(e) => setCourseTitle(e.target.value)}
          placeholder="External course title"
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:col-span-2 sm:text-sm"
        />
        <input
          type="text"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
          placeholder="Provider"
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount ₹"
          className="min-h-[40px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
        <button
          type="button"
          onClick={handleSubmit}
          className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full bg-[#1A63DB] px-4 text-[12px] font-medium text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Request
        </button>
      </div>

      {/* Requests List */}
      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[13px] font-semibold text-[#0D0D0D]">Stipend Requests</div>
          {(role === 'hr-admin' || role === 'executive') && (
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#E5E5E5] px-3 text-[11.5px] font-medium text-[#0D0D0D]"
            >
              <Download className="h-3 w-3" />
              Export CSV
            </button>
          )}
        </div>
        <div className="space-y-2">
          {stipendRequests.map((req) => (
            <div
              key={req.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-[#F0F0F0] p-3 text-[12.5px] sm:flex-row sm:items-center"
            >
              <div>
                <div className="font-semibold text-[#0D0D0D]">{req.courseTitle}</div>
                <div className="text-[11.5px] text-[#6E6E6E]">
                  {req.employeeName} · {req.provider} · ₹{req.amountINR.toLocaleString('en-IN')} ·{' '}
                  {req.status}
                </div>
              </div>
              {req.status === 'Pending Manager' &&
                (role === 'manager' || role === 'hr-admin') && (
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateStipendStatus(req.id, 'Approved')}
                      className="min-h-[34px] rounded-full bg-[#15803D] px-3 text-[11.5px] font-medium text-white"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStipendStatus(req.id, 'Rejected')}
                      className="min-h-[34px] rounded-full border border-[#FECACA] bg-[#FEF2F2] px-3 text-[11.5px] font-medium text-[#B91C1C]"
                    >
                      Reject
                    </button>
                  </div>
                )}
            </div>
          ))}
        </div>
      </div>

      {/* Completion Chart */}
      {(role === 'hr-admin' || role === 'executive') && (
        <div className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-4">
          <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
            Learning Completion by Department (%)
          </div>
          <div className="h-[200px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEPT_COMPLETION_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EDEDED" vertical={false} />
                <XAxis dataKey="dept" tick={{ fontSize: 11, fill: '#6E6E6E' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#6E6E6E' }} />
                <Tooltip />
                <Bar dataKey="completionPct" fill="#1A63DB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
