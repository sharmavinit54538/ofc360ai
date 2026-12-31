import { useMemo } from 'react'
import { getInitials } from '../../../data/harchiqStore'
import { generateDeterministicCodeMatrix } from '../../../lib/documentEngine'
import type { Employee, EmployeeIdCard, LetterheadConfig } from '../../../types/hrms'

interface IdCardCanvasProps {
  card: EmployeeIdCard
  employee: Employee
  brand: LetterheadConfig
  side: 'front' | 'back'
  compact?: boolean
}

function getThemeClasses(preset: EmployeeIdCard['themePreset']) {
  switch (preset) {
    case 'harchiq-blue':
      return {
        card: 'bg-[#1A63DB] text-white border-[#144EB0]',
        muted: 'text-[#DBEAFE]',
        badge: 'bg-white/20 text-white',
        footer: 'bg-[#144EB0] text-white',
        photoBg: 'bg-white/20 text-white',
        topBand: '',
      }
    case 'charcoal-dark':
      return {
        card: 'bg-[#141414] text-white border-[#262626]',
        muted: 'text-[#A3A3A3]',
        badge: 'bg-white/12 text-[#F5F5F5]',
        footer: 'bg-[#262626] text-white',
        photoBg: 'bg-white/10 text-white',
        topBand: '',
      }
    case 'slate-split':
      return {
        card: 'bg-white text-[#0D0D0D] border-[#CBD5E1]',
        muted: 'text-[#64748B]',
        badge: 'bg-white/18 text-white',
        footer: 'bg-[#F1F5F9] text-[#0F172A]',
        photoBg: 'bg-[#F1F5F9] text-[#0F172A]',
        topBand: 'bg-[#0F172A] text-white',
      }
    case 'minimal-white':
    default:
      return {
        card: 'bg-white text-[#0D0D0D] border-[#E5E5E5]',
        muted: 'text-[#6E6E6E]',
        badge: 'bg-[#F4F4F4] text-[#171717]',
        footer: 'bg-[#F4F4F4] text-[#0D0D0D]',
        photoBg: 'bg-[#F4F4F4] text-[#0D0D0D]',
        topBand: '',
      }
  }
}

export default function IdCardCanvas({
  card,
  employee,
  brand,
  side,
  compact = false,
}: IdCardCanvasProps) {
  const isLandscape = card.orientation === 'landscape'
  const theme = getThemeClasses(card.themePreset)
  const matrix = useMemo(
    () => generateDeterministicCodeMatrix(`HQ|${card.cardNumber}|${card.status}`, 15),
    [card.cardNumber, card.status]
  )

  const dims = compact
    ? isLandscape
      ? 'w-[240px] h-[151px]'
      : 'w-[151px] h-[240px]'
    : isLandscape
    ? 'w-[340px] h-[214px] sm:w-[390px] sm:h-[246px]'
    : 'w-[236px] h-[374px] sm:w-[258px] sm:h-[409px]'

  const initials = getInitials(employee.name)
  const zoom = card.photoZoom ?? 1
  const focusY = Math.round((card.photoFocusY ?? 0.35) * 100)

  if (side === 'back') {
    return (
      <div
        className={`${dims} relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white p-3.5 text-[#0D0D0D] shadow-[0_8px_24px_rgba(0,0,0,0.06)]`}
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-[#0D0D0D]" />
        <div className="pt-1">
          <div className={`${compact ? 'text-[9px]' : 'text-[11px]'} font-bold tracking-tight`}>
            {brand.companyName} · Verification
          </div>
          <div className={`${compact ? 'text-[7.5px]' : 'text-[9.5px]'} text-[#6E6E6E]`}>
            {brand.addressLine}
          </div>
        </div>

        <div
          className={`flex ${isLandscape ? 'flex-row items-center gap-3' : 'flex-col items-center gap-2.5'}`}
        >
          <div className="shrink-0 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-1.5">
            <svg
              viewBox="0 0 15 15"
              className={compact ? 'h-12 w-12' : isLandscape ? 'h-20 w-20' : 'h-24 w-24'}
              aria-label="Visual verification code"
            >
              {matrix.map((row, r) =>
                row.map((on, c) =>
                  on ? (
                    <rect key={`${r}-${c}`} x={c} y={r} width="0.96" height="0.96" fill="#0D0D0D" />
                  ) : null
                )
              )}
            </svg>
          </div>
          <div
            className={`${compact ? 'text-[7px]' : 'text-[9.5px]'} ${
              isLandscape ? 'text-left' : 'text-center'
            } space-y-0.5 text-[#404040]`}
          >
            <div className="font-mono font-semibold text-[#0D0D0D]">{card.cardNumber}</div>
            <div>
              Valid: {card.validFrom} → {card.validThru}
            </div>
            {card.accessCardAssetId && <div>Access Tag: {card.accessCardAssetId}</div>}
            {card.showBloodGroup && card.bloodGroup && <div>Blood Group: {card.bloodGroup}</div>}
            {card.showEmergencyContact && card.emergencyContactPhone && (
              <div>
                SOS: {card.emergencyContactName ? `${card.emergencyContactName} · ` : ''}
                {card.emergencyContactPhone}
              </div>
            )}
          </div>
        </div>

        <div className={`${compact ? 'text-[6.5px]' : 'text-[8px]'} leading-tight text-[#6E6E6E]`}>
          <div>
            {card.returnNote || `If found, return to ${brand.companyName}, ${brand.addressLine}.`}
          </div>
          {!compact && (
            <div className="mt-0.5 text-[#9CA3AF]">
              Visual verification mark — connect /verify endpoint in production.
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div
      className={`${dims} relative flex flex-col justify-between overflow-hidden rounded-2xl border shadow-[0_8px_24px_rgba(0,0,0,0.08)] ${theme.card}`}
    >
      {card.themePreset === 'minimal-white' && (
        <div className="absolute inset-x-0 top-0 h-1.5 bg-[#1A63DB]" />
      )}

      {/* Header */}
      <div
        className={`flex items-center justify-between gap-2 px-3.5 pt-3 pb-2 ${
          card.themePreset === 'slate-split' ? theme.topBand : ''
        }`}
      >
        <div className="min-w-0">
          <div
            className={`truncate font-bold tracking-[-0.02em] ${
              compact ? 'text-[10px]' : 'text-[13px]'
            }`}
          >
            {brand.companyName}
          </div>
          <div
            className={`truncate ${compact ? 'text-[6.5px]' : 'text-[8.5px]'} ${
              card.themePreset === 'slate-split' ? 'text-[#CBD5E1]' : theme.muted
            }`}
          >
            {brand.tagline}
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 font-semibold tracking-wide ${
            compact ? 'text-[6.5px]' : 'text-[8px]'
          } ${theme.badge}`}
        >
          {card.cardType}
        </span>
      </div>

      {/* Body */}
      <div
        className={`flex flex-1 items-center gap-3 px-4 py-2 ${
          isLandscape ? 'flex-row text-left' : 'flex-col justify-center text-center'
        }`}
      >
        <div
          className={`relative shrink-0 overflow-hidden rounded-xl ${theme.photoBg} ${
            compact
              ? isLandscape
                ? 'h-14 w-14'
                : 'h-16 w-16'
              : isLandscape
              ? 'h-24 w-24'
              : 'h-28 w-28'
          } flex items-center justify-center font-bold`}
        >
          {card.photoDataUrl ? (
            <img
              src={card.photoDataUrl}
              alt={employee.name}
              className="h-full w-full object-cover"
              style={{
                transform: `scale(${zoom})`,
                objectPosition: `50% ${focusY}%`,
              }}
            />
          ) : (
            <span className={compact ? 'text-[16px]' : 'text-[30px]'}>{initials}</span>
          )}
        </div>

        <div className="min-w-0">
          <div
            className={`truncate font-bold leading-tight ${
              compact ? 'text-[11px]' : 'text-[16px]'
            }`}
          >
            {employee.name}
          </div>
          <div
            className={`mt-0.5 truncate ${compact ? 'text-[8px]' : 'text-[11px]'} ${theme.muted}`}
          >
            {employee.designation}
          </div>
          <div
            className={`truncate ${compact ? 'text-[7.5px]' : 'text-[10px]'} ${theme.muted}`}
          >
            {employee.department}
          </div>
          <div
            className={`mt-1.5 font-mono font-semibold ${
              compact ? 'text-[7.5px]' : 'text-[10px]'
            }`}
          >
            {employee.id} · {card.cardNumber}
          </div>
          <div
            className={`${compact ? 'text-[6.5px]' : 'text-[9px]'} ${theme.muted}`}
          >
            Valid Thru: {card.validThru}
          </div>
        </div>
      </div>

      {/* Footer Strip */}
      <div
        className={`flex items-center justify-between px-3.5 py-2 font-medium ${
          compact ? 'text-[6.5px]' : 'text-[9px]'
        } ${theme.footer}`}
      >
        <span className="truncate">{employee.location}</span>
        <span className="shrink-0 uppercase opacity-90">
          v{card.version} · {card.status}
        </span>
      </div>
    </div>
  )
}
