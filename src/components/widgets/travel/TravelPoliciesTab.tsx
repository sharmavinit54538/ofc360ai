import { Info } from 'lucide-react'
import { useHarchiq } from '../../../data/harchiqStore'
import type { TravelCityTier } from '../../../types/hrms'

const TIERS: TravelCityTier[] = ['Tier 1 Metro', 'Tier 2 / Jaipur', 'Other']

export default function TravelPoliciesTab() {
  const { role, travelPolicy, updateTravelPolicy } = useHarchiq()
  const editable = role === 'hr-admin'

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[12px] text-[#92400E]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
        <span>
          Demo metadata only — verify corporate GST invoice rules, per-diem taxability, and
          receipt compliance with your CA before live deployment.
        </span>
      </div>

      <div className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
        <h4 className="mb-3 text-[13.5px] font-semibold text-[#0D0D0D]">
          City-Tier Daily Per-Diem & Hotel Caps (₹)
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-[12.5px]">
            <thead>
              <tr className="border-b border-[#EDEDED] text-[11px] text-[#6E6E6E]">
                <th className="py-2 font-medium">City Tier</th>
                <th className="py-2 font-medium">Daily Per-Diem (₹)</th>
                <th className="py-2 font-medium">Hotel Night Cap (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {TIERS.map((tier) => (
                <tr key={tier}>
                  <td className="py-2.5 font-medium text-[#0D0D0D]">{tier}</td>
                  <td className="py-2.5">
                    <input
                      type="number"
                      disabled={!editable}
                      value={travelPolicy.perDiemByTier[tier]}
                      onChange={(e) =>
                        updateTravelPolicy({
                          perDiemByTier: {
                            ...travelPolicy.perDiemByTier,
                            [tier]: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-28 rounded-lg border border-[#E5E5E5] px-2 py-1 text-base disabled:bg-[#F9F9F8] sm:text-sm"
                    />
                  </td>
                  <td className="py-2.5">
                    <input
                      type="number"
                      disabled={!editable}
                      value={travelPolicy.hotelCapByTier[tier]}
                      onChange={(e) =>
                        updateTravelPolicy({
                          hotelCapByTier: {
                            ...travelPolicy.hotelCapByTier,
                            [tier]: Number(e.target.value) || 0,
                          },
                        })
                      }
                      className="w-28 rounded-lg border border-[#E5E5E5] px-2 py-1 text-base disabled:bg-[#F9F9F8] sm:text-sm"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-3.5">
          <div className="text-[11.5px] text-[#6E6E6E]">Two-Wheeler Rate (₹/km)</div>
          <input
            type="number"
            disabled={!editable}
            value={travelPolicy.mileageRateTwoWheeler}
            onChange={(e) =>
              updateTravelPolicy({ mileageRateTwoWheeler: Number(e.target.value) || 0 })
            }
            className="mt-1.5 w-24 rounded-lg border border-[#E5E5E5] px-2 py-1 text-base disabled:bg-[#F9F9F8] sm:text-sm"
          />
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-3.5">
          <div className="text-[11.5px] text-[#6E6E6E]">Four-Wheeler Rate (₹/km)</div>
          <input
            type="number"
            disabled={!editable}
            value={travelPolicy.mileageRateFourWheeler}
            onChange={(e) =>
              updateTravelPolicy({ mileageRateFourWheeler: Number(e.target.value) || 0 })
            }
            className="mt-1.5 w-24 rounded-lg border border-[#E5E5E5] px-2 py-1 text-base disabled:bg-[#F9F9F8] sm:text-sm"
          />
        </div>
        <div className="rounded-xl border border-[#E5E5E5] bg-white p-3.5">
          <div className="text-[11.5px] text-[#6E6E6E]">Exec Approval Threshold (₹)</div>
          <input
            type="number"
            disabled={!editable}
            value={travelPolicy.executiveThresholdINR}
            onChange={(e) =>
              updateTravelPolicy({ executiveThresholdINR: Number(e.target.value) || 0 })
            }
            className="mt-1.5 w-28 rounded-lg border border-[#E5E5E5] px-2 py-1 text-base disabled:bg-[#F9F9F8] sm:text-sm"
          />
        </div>
      </div>
    </div>
  )
}
