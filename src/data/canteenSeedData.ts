import type {
  CanteenBillingConfig,
  EventRsvp,
  MealMenuItem,
  MealOptIn,
  OfficeEvent,
} from '../types/hrms'

export const INITIAL_CANTEEN_CONFIG: CanteenBillingConfig = {
  mealRateINR: 0,
  companySubsidyPct: 0,
  cutoffHHMM: '10:30',
}

export const INITIAL_MEAL_MENU: MealMenuItem[] = []

export const INITIAL_MEAL_OPT_INS: MealOptIn[] = []

export const INITIAL_OFFICE_EVENTS: OfficeEvent[] = []

export const INITIAL_EVENT_RSVPS: EventRsvp[] = []
