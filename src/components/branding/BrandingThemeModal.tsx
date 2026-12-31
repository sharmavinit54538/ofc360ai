import {
  AlertTriangle,
  Check,
  Monitor,
  Moon,
  Palette,
  Sun,
  Upload,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import { useHarchiq } from '../../data/harchiqStore'
import {
  ACCENT_PRESETS,
  computeContrastRatio,
  pickAccessibleForeground,
} from '../../lib/themeEngine'
import type { AppearanceMode } from '../../types/hrms'

interface BrandingThemeModalProps {
  open: boolean
  onClose: () => void
}

export default function BrandingThemeModal({ open, onClose }: BrandingThemeModalProps) {
  const {
    role,
    brandConfig,
    appearanceMode,
    setAppearanceMode,
    updateBrandConfig,
  } = useHarchiq()

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)

  if (!open) return null

  const canEditBrand = role === 'hr-admin' || role === 'executive'
  const fgColor = pickAccessibleForeground(brandConfig.primaryColor)
  const contrastRatio = computeContrastRatio(brandConfig.primaryColor, fgColor)
  const lowContrast = contrastRatio < 4.5

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 512 * 1024) {
      setStatusMsg('Logo must be 512 KB or smaller (PNG/JPG/WebP).')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result.startsWith('data:image/')) {
        updateBrandConfig({ logoDataUrl: reader.result })
        setStatusMsg('Logo updated.')
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88dvh] w-full max-w-[520px] overflow-y-auto rounded-t-3xl border border-[#E5E5E5] bg-white p-5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3.5">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[#1A63DB]" />
            <div>
              <h3 className="text-[15px] font-semibold text-[#0D0D0D]">
                Appearance & Branding
              </h3>
              <p className="text-[11.5px] text-[#6E6E6E]">
                Light / Dark theme for all roles
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E5E5] text-[#404040] hover:bg-[#F4F4F4]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {/* Appearance Mode */}
          <div>
            <div className="mb-2 text-[12px] font-semibold text-[#0D0D0D]">Appearance Mode</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'light', label: 'Light', icon: Sun },
                  { id: 'dark', label: 'Dark', icon: Moon },
                  { id: 'system', label: 'System', icon: Monitor },
                ] as Array<{ id: AppearanceMode; label: string; icon: typeof Sun }>
              ).map(({ id, label, icon: Icon }) => {
                const active = appearanceMode === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAppearanceMode(id)}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border text-[12.5px] font-medium transition-colors ${
                      active
                        ? 'border-[#1A63DB] bg-[#EFF6FF] text-[#1A63DB]'
                        : 'border-[#E5E5E5] bg-white text-[#404040] hover:border-[#171717]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Accent Color + WCAG Contrast */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11.5px] text-[#6E6E6E]">
              <span className="font-semibold text-[#0D0D0D]">Accent Color</span>
              <span
                className={
                  lowContrast ? 'font-medium text-[#B45309]' : 'font-medium text-[#15803D]'
                }
              >
                Contrast: {contrastRatio}:1 ({fgColor === '#FFFFFF' ? 'White' : 'Dark'} text)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  disabled={!canEditBrand}
                  onClick={() => updateBrandConfig({ primaryColor: preset.hex })}
                  style={{ backgroundColor: preset.hex }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 disabled:opacity-50"
                  title={preset.label}
                >
                  {brandConfig.primaryColor.toLowerCase() === preset.hex.toLowerCase() && (
                    <Check className="h-4 w-4 text-white" />
                  )}
                </button>
              ))}
              <input
                type="color"
                disabled={!canEditBrand}
                value={brandConfig.primaryColor}
                onChange={(e) => updateBrandConfig({ primaryColor: e.target.value })}
                className="h-8 w-10 cursor-pointer rounded border border-[#E5E5E5] bg-white p-0.5 disabled:opacity-50"
                aria-label="Custom accent color"
              />
            </div>
            {lowContrast && (
              <div className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] text-[#B45309]">
                <AlertTriangle className="h-3.5 w-3.5" />
                Low WCAG contrast (&lt; 4.5:1) — consider a darker accent shade.
              </div>
            )}
          </div>

          {/* Logo Upload & Powered by */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDEDED] pt-3">
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={!canEditBrand}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-white px-3 text-[11.5px] font-medium text-[#0D0D0D] disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Logo (≤512KB)
              </button>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-[#404040]">
              <input
                type="checkbox"
                disabled={!canEditBrand}
                checked={brandConfig.showPoweredBy}
                onChange={(e) => updateBrandConfig({ showPoweredBy: e.target.checked })}
                className="h-4 w-4 accent-[#1A63DB]"
              />
              Show "Powered by OFC360"
            </label>
          </div>

          {statusMsg && (
            <div className="text-[12px] font-medium text-[#15803D]">{statusMsg}</div>
          )}
        </div>
      </div>
    </div>
  )
}
