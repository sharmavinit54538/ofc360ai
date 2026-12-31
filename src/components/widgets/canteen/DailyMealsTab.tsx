import { Clock, UtensilsCrossed } from 'lucide-react'
import { useState } from 'react'
import { useHarchiq } from '../../../data/harchiqStore'
import { isCutoffPassed } from '../../../lib/canteenEngine'
import type { DietaryTag } from '../../../types/hrms'

const DIETS: DietaryTag[] = ['Veg', 'Jain', 'Vegan', 'Gluten-Free']

export default function DailyMealsTab() {
  const { currentUser, role, canteenConfig, mealMenu, mealOptIns, toggleMealOptIn } = useHarchiq()
  const [dietaryPref, setDietaryPref] = useState<DietaryTag>('Veg')
  const [allergyNote, setAllergyNote] = useState('')
  const [guestMeal, setGuestMeal] = useState(false)

  const empId = currentUser?.id ?? 'EMP-SELF'
  const cutoffPassed = isCutoffPassed(canteenConfig.cutoffHHMM) && role !== 'hr-admin'

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-2 rounded-xl border border-[#EDEDED] bg-[#F9F9F8] px-3.5 py-2.5 text-[12px] text-[#404040] sm:flex-row sm:items-center">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-4 w-4 text-[#1A63DB]" />
          Daily cutoff: <strong>{canteenConfig.cutoffHHMM} IST</strong>
          {cutoffPassed ? ' (passed — opt-in locked except HR Admin)' : ' (open)'}
        </span>
        <span className="text-[11px] text-[#6E6E6E]">Opting out helps reduce food waste.</span>
      </div>

      {/* Dietary preferences */}
      <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 sm:grid-cols-3">
        <select
          value={dietaryPref}
          onChange={(e) => setDietaryPref(e.target.value as DietaryTag)}
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        >
          {DIETS.map((d) => (
            <option key={d} value={d}>
              Preference: {d}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={allergyNote}
          onChange={(e) => setAllergyNote(e.target.value)}
          placeholder="Optional allergy note (voluntary)"
          className="min-h-[42px] rounded-xl border border-[#E5E5E5] bg-white px-3 text-base sm:text-sm"
        />
        <label className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3 text-[12.5px] text-[#0D0D0D]">
          <input
            type="checkbox"
            checked={guestMeal}
            onChange={(e) => setGuestMeal(e.target.checked)}
            className="h-4 w-4 accent-[#1A63DB]"
          />
          +1 Guest Meal
        </label>
      </div>

      {/* Mon-Sat Menu */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {mealMenu.map((item) => {
          const myOpt = mealOptIns.find(
            (m) => m.menuItemId === item.id && m.employeeId === empId
          )
          const isOptedIn = myOpt && myOpt.status !== 'Opted Out'
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E5E5] bg-white p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0D0D0D]">
                    <UtensilsCrossed className="h-3.5 w-3.5 text-[#1A63DB]" />
                    {item.day} · {item.slot}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${
                      isOptedIn
                        ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'
                        : 'border-[#E5E5E5] bg-[#F9F9F8] text-[#6E6E6E]'
                    }`}
                  >
                    {isOptedIn ? `Opted In (${myOpt.dietaryPref})` : 'Not Opted In'}
                  </span>
                </div>
                <p className="mt-2 text-[13px] text-[#404040]">{item.dish}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {item.dietaryTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[#F4F4F4] px-2 py-0.5 text-[10.5px] text-[#404040]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={cutoffPassed}
                onClick={() => toggleMealOptIn(item.id, dietaryPref, guestMeal, allergyNote)}
                className={`mt-3 min-h-[44px] w-full rounded-full text-[12.5px] font-medium transition-colors disabled:opacity-40 ${
                  isOptedIn
                    ? 'border border-[#E5E5E5] bg-white text-[#0D0D0D] hover:border-[#171717]'
                    : 'bg-[#1A63DB] text-white'
                }`}
              >
                {isOptedIn ? 'Opt Out' : guestMeal ? 'Opt In (+ Guest)' : 'Opt In'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
