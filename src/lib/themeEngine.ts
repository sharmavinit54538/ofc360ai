import type { AppearanceMode, BrandConfig } from '../types/hrms'

const RESERVED_SLUGS = new Set(['www', 'api', 'admin', 'app', 'mail', 'auth', 'cdn', 'status'])

export const ACCENT_PRESETS: Array<{ label: string; hex: string }> = [
  { label: 'Classic Blue', hex: '#1A63DB' },
  { label: 'Monochrome', hex: '#171717' },
  { label: 'Teal', hex: '#0F766E' },
  { label: 'Indigo', hex: '#4338CA' },
  { label: 'Forest', hex: '#166534' },
  { label: 'Rust', hex: '#B45309' },
]

export const DEFAULT_BRAND_PRESETS: Record<'ofc360' | 'harchiq' | 'custom', BrandConfig> = {
  ofc360: {
    presetId: 'ofc360',
    brandName: 'Ofc360',
    monogram: 'O3',
    tagline: 'All-in-One Conversational HRMS',
    subdomainSlug: 'hq',
    primaryColor: '#1A63DB',
    radiusMode: 'rounded',
    densityMode: 'comfortable',
    showPoweredBy: false,
  },
  harchiq: {
    presetId: 'harchiq',
    brandName: 'Harchiq',
    monogram: 'H',
    tagline: 'Jaipur HQ Workspace',
    subdomainSlug: 'harchiq',
    primaryColor: '#1A63DB',
    radiusMode: 'rounded',
    densityMode: 'comfortable',
    showPoweredBy: true,
  },
  custom: {
    presetId: 'custom',
    brandName: 'Acme Corp',
    monogram: 'AC',
    tagline: 'People & Workplace OS',
    subdomainSlug: 'acme',
    primaryColor: '#0F766E',
    radiusMode: 'rounded',
    densityMode: 'comfortable',
    showPoweredBy: true,
  },
}

const STORAGE_BRAND_KEY = 'ofc360_brand_config'
const STORAGE_MODE_KEY = 'ofc360_appearance_mode'

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim()
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return [26, 99, 219]
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function computeContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA)
  const l2 = relativeLuminance(hexB)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2))
}

export function pickAccessibleForeground(bgHex: string): '#FFFFFF' | '#0D0D0D' {
  const whiteContrast = computeContrastRatio(bgHex, '#FFFFFF')
  const darkContrast = computeContrastRatio(bgHex, '#0D0D0D')
  return whiteContrast >= darkContrast ? '#FFFFFF' : '#0D0D0D'
}

export function validateTenantSlug(slug: string): { valid: boolean; error?: string } {
  const clean = slug.trim().toLowerCase()
  if (!clean) return { valid: false, error: 'Subdomain cannot be empty.' }
  if (!/^[a-z0-9-]+$/.test(clean)) {
    return { valid: false, error: 'Use only lowercase letters, numbers, and hyphens.' }
  }
  if (clean.startsWith('-') || clean.endsWith('-')) {
    return { valid: false, error: 'Cannot start or end with a hyphen.' }
  }
  if (RESERVED_SLUGS.has(clean)) {
    return { valid: false, error: `"${clean}" is a reserved subdomain.` }
  }
  return { valid: true }
}

export function resolveEffectiveTheme(mode: AppearanceMode): 'light' | 'dark' {
  if (mode === 'system') {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return 'light'
  }
  return mode
}

export function applyBrandCssVariables(brand: BrandConfig, mode: AppearanceMode): void {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const effective = resolveEffectiveTheme(mode)

  root.setAttribute('data-theme', effective)
  root.setAttribute('data-density', brand.densityMode)
  root.setAttribute('data-radius', brand.radiusMode)

  const fg = pickAccessibleForeground(brand.primaryColor)
  root.style.setProperty('--brand-primary', brand.primaryColor)
  root.style.setProperty('--brand-primary-fg', fg)

  const radiusMap = { sharp: '6px', rounded: '12px', pill: '9999px' }
  root.style.setProperty('--brand-radius', radiusMap[brand.radiusMode])

  document.title = `Ask ${brand.brandName} — Conversational HRMS`
}

export function validateImportedBrandJson(raw: string): BrandConfig | null {
  try {
    const parsed = JSON.parse(raw) as Partial<BrandConfig>
    if (!parsed || typeof parsed.brandName !== 'string' || typeof parsed.primaryColor !== 'string') {
      return null
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(parsed.primaryColor)) return null
    const slug = typeof parsed.subdomainSlug === 'string' ? parsed.subdomainSlug : 'hq'
    if (!validateTenantSlug(slug).valid) return null
    return {
      presetId: parsed.presetId === 'harchiq' || parsed.presetId === 'custom' ? parsed.presetId : 'ofc360',
      brandName: parsed.brandName.slice(0, 40),
      monogram: (parsed.monogram ?? parsed.brandName.slice(0, 2)).slice(0, 2).toUpperCase(),
      tagline: (parsed.tagline ?? '').slice(0, 80),
      subdomainSlug: slug,
      primaryColor: parsed.primaryColor,
      radiusMode:
        parsed.radiusMode === 'sharp' || parsed.radiusMode === 'pill' ? parsed.radiusMode : 'rounded',
      densityMode: parsed.densityMode === 'compact' ? 'compact' : 'comfortable',
      showPoweredBy: Boolean(parsed.showPoweredBy),
      logoDataUrl:
        typeof parsed.logoDataUrl === 'string' && parsed.logoDataUrl.startsWith('data:image/')
          ? parsed.logoDataUrl
          : undefined,
    }
  } catch {
    return null
  }
}

export function loadSavedBrand(): BrandConfig {
  try {
    const raw = localStorage.getItem(STORAGE_BRAND_KEY)
    if (raw) {
      const validated = validateImportedBrandJson(raw)
      if (validated) return validated
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_BRAND_PRESETS.ofc360
}

export function saveBrand(brand: BrandConfig): void {
  try {
    localStorage.setItem(STORAGE_BRAND_KEY, JSON.stringify(brand))
  } catch {
    // ignore storage errors
  }
}

export function loadSavedAppearance(): AppearanceMode {
  try {
    const val = localStorage.getItem(STORAGE_MODE_KEY)
    if (val === 'light' || val === 'dark' || val === 'system') return val
  } catch {
    // ignore
  }
  return 'light'
}

export function saveAppearance(mode: AppearanceMode): void {
  try {
    localStorage.setItem(STORAGE_MODE_KEY, mode)
  } catch {
    // ignore
  }
}
