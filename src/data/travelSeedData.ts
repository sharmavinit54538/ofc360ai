import type { TravelPolicyConfig, TravelTripRequest } from '../types/hrms'

export const INITIAL_TRAVEL_POLICY: TravelPolicyConfig = {
  perDiemByTier: {
    'Tier 1 Metro': 0,
    'Tier 2 / Jaipur': 0,
    Other: 0,
  },
  hotelCapByTier: {
    'Tier 1 Metro': 0,
    'Tier 2 / Jaipur': 0,
    Other: 0,
  },
  mileageRateTwoWheeler: 0,
  mileageRateFourWheeler: 0,
  executiveThresholdINR: 10000,
}

export const INITIAL_TRAVEL_TRIPS: TravelTripRequest[] = []
