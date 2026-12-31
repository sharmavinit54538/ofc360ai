export interface TrustConfig {
  companyName: string
  legalEntityName: string
  hqLocation: string
  governingCity: string
  securityEmail: string
  privacyEmail: string
  supportEmail: string
  grievanceOfficer: string
  lastUpdated: string
  version: string
  isDraftForReview: boolean
  isDemoMode: boolean
}

export const TRUST_CONFIG: TrustConfig = {
  companyName: 'Ofc360',
  legalEntityName: 'EquinoxSphere — Ofc360',
  hqLocation: 'Jaipur, Rajasthan, India',
  governingCity: 'Jaipur, Rajasthan',
  securityEmail: 'security@ofc360.com',
  privacyEmail: 'privacy@ofc360.com',
  supportEmail: 'support@ofc360.com',
  grievanceOfficer: 'Designated Grievance Officer, Ofc360 (Jaipur)',
  lastUpdated: 'December 30, 2026',
  version: '1.0',
  isDraftForReview: true,
  isDemoMode: true,
}
