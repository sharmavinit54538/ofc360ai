import { Download } from 'lucide-react'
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
import {
  computeKitchenHeadcount,
  computeMonthlyMealBill,
  safeExportCsv,
} from '../../../lib/canteenEngine'
import AccessRestrictedCard from '../AccessRestrictedCard'

export default function VendorBillingTab() {
  const {
    role,
    setRole,
    canteenConfig,
    mealOptIns,
    redeemMealPass,
    updateCanteenConfig,
    logSecurityEvent,
  } = useHarchiq()

  if (role !== 'hr-admin' && role !== 'executive') {
    return (
      <AccessRestrictedCard
        feature="Kitchen Prep & Vendor Billing"
        requiredRoles={['hr-admin', 'executive']}
        onSwitchRole={setRole}
      />
    )
  }

  const headcount = computeKitchenHeadcount(mealOptIns)
  const bill = computeMonthlyMealBill(headcount.totalMeals * 22, canteenConfig)
  const chartData = Object.entries(headcount.byDiet).map(([diet, count]) => ({ diet, count }))

  const handleExport = () => {
    safeExportCsv(
      ['Token', 'Employee', 'Date', 'Diet', 'Guest', 'Status'],
      mealOptIns.map((m) => [
        m.id,
        m.employeeName,
        m.date,
        m.dietaryPref,
        m.guestMeal ? 'Yes' : 'No',
        m.status,
      ]),
      'ofc360-canteen-prep.csv'
    )
    logSecurityEvent('Canteen CSV Exported', `Exported ${mealOptIns.length} meal tokens.`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-[13px] font-semibold text-[#0D0D0D]">
          Kitchen Prep Headcount & Billing Estimate
        </div>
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
          <div className="text-[11px] text-[#6E6E6E]">Today Total Meals</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">{headcount.totalMeals}</div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Est. Monthly Gross</div>
          <div className="mt-1 text-[20px] font-semibold text-[#0D0D0D]">
            ₹{bill.grossINR.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Company Subsidy ({canteenConfig.companySubsidyPct}%)</div>
          <div className="mt-1 text-[20px] font-semibold text-[#15803D]">
            ₹{bill.companySubsidyINR.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] p-3">
          <div className="text-[11px] text-[#6E6E6E]">Employee Share</div>
          <div className="mt-1 text-[20px] font-semibold text-[#1A63DB]">
            ₹{bill.employeeShareINR.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Config */}
      {role === 'hr-admin' && (
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 sm:grid-cols-3">
          <div>
            <div className="text-[11px] text-[#6E6E6E]">Rate per Meal (₹)</div>
            <input
              type="number"
              value={canteenConfig.mealRateINR}
              onChange={(e) => updateCanteenConfig({ mealRateINR: Number(e.target.value) || 0 })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-sm"
            />
          </div>
          <div>
            <div className="text-[11px] text-[#6E6E6E]">Company Subsidy (%)</div>
            <input
              type="number"
              min={0}
              max={100}
              value={canteenConfig.companySubsidyPct}
              onChange={(e) =>
                updateCanteenConfig({ companySubsidyPct: Number(e.target.value) || 0 })
              }
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-sm"
            />
          </div>
          <div>
            <div className="text-[11px] text-[#6E6E6E]">Cutoff Time (IST)</div>
            <input
              type="time"
              value={canteenConfig.cutoffHHMM}
              onChange={(e) => updateCanteenConfig({ cutoffHHMM: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-1.5 text-base sm:text-sm"
            />
          </div>
        </div>
      )}

      <div className="min-w-0 rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <div className="mb-3 text-[13px] font-semibold text-[#0D0D0D]">
          Prep Count by Dietary Tag
        </div>
        <div className="h-[190px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDEDED" vertical={false} />
              <XAxis dataKey="diet" tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6E6E6E' }} />
              <Tooltip />
              <Bar dataKey="count" fill="#1A63DB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Redemption list */}
      <div className="space-y-1.5 rounded-2xl border border-[#E5E5E5] bg-white p-3">
        {mealOptIns.map((m) => (
          <div
            key={m.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F0F0F0] px-3 py-2 text-[12px]"
          >
            <span>
              <strong>{m.employeeName}</strong> · {m.dietaryPref}
              {m.guestMeal ? ' (+1 Guest)' : ''} · {m.status}
            </span>
            {m.status === 'Active' && role === 'hr-admin' && (
              <button
                type="button"
                onClick={() => redeemMealPass(m.id)}
                className="min-h-[32px] rounded-full bg-[#15803D] px-3 text-[11px] font-medium text-white"
              >
                Mark Served
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
