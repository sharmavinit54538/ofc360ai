import { createElement, type ReactNode } from 'react'
import type {
  Employee,
  EmployeeIdCard,
  LetterheadConfig,
} from '../types/hrms'

export const MERGE_TAGS = [
  '{{full_name}}',
  '{{employee_id}}',
  '{{designation}}',
  '{{department}}',
  '{{branch}}',
  '{{manager_name}}',
  '{{joining_date}}',
  '{{ctc_annual}}',
  '{{ctc_monthly}}',
  '{{today_date}}',
  '{{ref_number}}',
  '{{company_name}}',
  '{{signatory_name}}',
  '{{signatory_title}}',
] as const

export function formatINRPlain(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`
}

export function formatDocDate(isoOrDate?: string): string {
  if (!isoOrDate) return ''
  const d = new Date(isoOrDate)
  if (Number.isNaN(d.getTime())) return isoOrDate
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

export function generateRefNumber(prefix: string, sequence: number): string {
  const padded = String(sequence).padStart(4, '0')
  return `${prefix.replace(/\/+$/, '')}/${padded}`
}

export interface MergeContext {
  fullName?: string
  employeeId?: string
  designation?: string
  department?: string
  branch?: string
  managerName?: string
  joiningDate?: string
  ctcAnnual?: number
  refNumber?: string
  brand: LetterheadConfig
  extras?: Record<string, string>
}

export function resolveMergeTags(
  template: string,
  ctx: MergeContext
): { text: string; unresolvedTags: string[] } {
  const annual = ctx.ctcAnnual ?? 0
  const monthly = Math.round(annual / 12)
  const map: Record<string, string> = {
    full_name: ctx.fullName || '',
    employee_id: ctx.employeeId || '',
    designation: ctx.designation || '',
    department: ctx.department || '',
    branch: ctx.branch || ctx.brand.addressLine || '',
    manager_name: ctx.managerName || '',
    joining_date: ctx.joiningDate ? formatDocDate(ctx.joiningDate) : '',
    ctc_annual: annual > 0 ? formatINRPlain(annual) : '',
    ctc_monthly: monthly > 0 ? formatINRPlain(monthly) : '',
    today_date: formatDocDate(new Date().toISOString().slice(0, 10)),
    ref_number: ctx.refNumber || '',
    company_name: ctx.brand.companyName || '',
    signatory_name: ctx.brand.signatoryName || '',
    signatory_title: ctx.brand.signatoryTitle || '',
    ...(ctx.extras ?? {}),
  }

  const unresolved = new Set<string>()
  const text = template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (match, key: string) => {
    const val = map[key]
    if (val !== undefined && val !== '') return val
    unresolved.add(key)
    return match
  })

  return { text, unresolvedTags: Array.from(unresolved) }
}

/** Inline renderer highlighting unresolved {{tags}} and **bold** labels safely (no dangerouslySetInnerHTML). */
function renderInlineTokens(line: string, keyPrefix: string): ReactNode[] {
  const parts = line.split(/(\{\{[^}]+\}\}|\*\*[^*]+\*\*)/g)
  return parts.filter(Boolean).map((part, i) => {
    const key = `${keyPrefix}-${i}`
    if (part.startsWith('{{') && part.endsWith('}}')) {
      return createElement(
        'span',
        {
          key,
          className:
            'inline-block rounded bg-[#FFFBEB] px-1 py-0.5 font-mono text-[11px] font-medium text-[#B45309] ring-1 ring-[#FDE68A]',
        },
        part
      )
    }
    if (part.startsWith('**') && part.endsWith('**')) {
      return createElement(
        'strong',
        { key, className: 'font-semibold text-[#0D0D0D]' },
        part.slice(2, -2)
      )
    }
    return part
  })
}

/** Safe structured React JSX parser for letter body text. */
export function renderDocumentBody(body: string): ReactNode[] {
  const lines = body.replace(/\r\n/g, '\n').split('\n')
  const nodes: ReactNode[] = []
  let bulletBuffer: string[] = []

  const flushBullets = (idx: number) => {
    if (bulletBuffer.length === 0) return
    nodes.push(
      createElement(
        'ul',
        {
          key: `ul-${idx}`,
          className: 'my-2.5 ml-5 list-disc space-y-1 text-[12.5px] leading-[1.65] text-[#262626]',
        },
        bulletBuffer.map((item, bIdx) =>
          createElement('li', { key: `li-${idx}-${bIdx}` }, renderInlineTokens(item, `li-${idx}-${bIdx}`))
        )
      )
    )
    bulletBuffer = []
  }

  lines.forEach((raw, idx) => {
    const trimmed = raw.trim()
    if (!trimmed) {
      flushBullets(idx)
      return
    }
    if (trimmed.startsWith('## ')) {
      flushBullets(idx)
      nodes.push(
        createElement(
          'h4',
          {
            key: `h4-${idx}`,
            className: 'mt-4 mb-1.5 text-[12.5px] font-semibold text-[#0D0D0D]',
          },
          renderInlineTokens(trimmed.slice(3), `h4-${idx}`)
        )
      )
      return
    }
    if (trimmed.startsWith('- ')) {
      bulletBuffer.push(trimmed.slice(2))
      return
    }
    flushBullets(idx)
    nodes.push(
      createElement(
        'p',
        {
          key: `p-${idx}`,
          className: 'my-2 text-[12.5px] leading-[1.68] text-[#262626]',
        },
        renderInlineTokens(trimmed, `p-${idx}`)
      )
    )
  })
  flushBullets(lines.length)
  return nodes
}

/** Deterministic lightweight 21×21 matrix visual emblem for ID card backs. */
export function generateDeterministicCodeMatrix(payload: string, size = 15): boolean[][] {
  let seed = 2166136261
  for (let i = 0; i < payload.length; i++) {
    seed ^= payload.charCodeAt(i)
    seed = Math.imul(seed, 16777619)
  }

  const nextBit = () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) % 2 === 0
  }

  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  )

  const placeFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const isBorder = r === 0 || r === 4 || c === 0 || c === 4
        const isCenter = r === 2 && c === 2
        if (r0 + r < size && c0 + c < size) {
          matrix[r0 + r][c0 + c] = isBorder || isCenter
        }
      }
    }
  }

  placeFinder(0, 0)
  placeFinder(0, size - 5)
  placeFinder(size - 5, 0)

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTL = r < 6 && c < 6
      const inTR = r < 6 && c >= size - 6
      const inBL = r >= size - 6 && c < 6
      if (!inTL && !inTR && !inBL) {
        matrix[r][c] = nextBit()
      }
    }
  }
  return matrix
}

/** Neutralizes formula-injection prefixes and escapes CSV values safely. */
export function safeExportCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): void {
  const escapeCell = (val: string | number | boolean | null | undefined): string => {
    let str = val === null || val === undefined ? '' : String(val)
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`
    }
    return `"${str.replace(/"/g, '""')}"`
  }

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function getThemeColors(preset: EmployeeIdCard['themePreset']) {
  switch (preset) {
    case 'harchiq-blue':
      return {
        bg: '#1A63DB',
        accent: '#DBEAFE',
        text: '#FFFFFF',
        muted: '#DBEAFE',
        badgeBg: 'rgba(255,255,255,0.18)',
        badgeText: '#FFFFFF',
        band: '#144EB0',
      }
    case 'charcoal-dark':
      return {
        bg: '#141414',
        accent: '#FFFFFF',
        text: '#FFFFFF',
        muted: '#A3A3A3',
        badgeBg: 'rgba(255,255,255,0.12)',
        badgeText: '#F5F5F5',
        band: '#262626',
      }
    case 'slate-split':
      return {
        bg: '#FFFFFF',
        accent: '#0F172A',
        text: '#0D0D0D',
        muted: '#64748B',
        badgeBg: '#E2E8F0',
        badgeText: '#0F172A',
        band: '#0F172A',
      }
    case 'minimal-white':
    default:
      return {
        bg: '#FFFFFF',
        accent: '#1A63DB',
        text: '#0D0D0D',
        muted: '#6E6E6E',
        badgeBg: '#F4F4F4',
        badgeText: '#171717',
        band: '#F4F4F4',
      }
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Image load failed'))
    img.src = src
  })
}

/** Pure Canvas 2D CR80 (300 DPI equivalent) ID card PNG exporter — zero external CDN dependency. */
export async function renderIdCardToPng(
  card: EmployeeIdCard,
  employee: Employee,
  brand: LetterheadConfig,
  side: 'front' | 'back'
): Promise<string> {
  const isLandscape = card.orientation === 'landscape'
  const w = isLandscape ? 1011 : 638
  const h = isLandscape ? 638 : 1011

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')

  const theme = getThemeColors(card.themePreset)
  const radius = 34

  // Rounded clip
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(radius, 0)
  ctx.lineTo(w - radius, 0)
  ctx.quadraticCurveTo(w, 0, w, radius)
  ctx.lineTo(w, h - radius)
  ctx.quadraticCurveTo(w, h, w - radius, h)
  ctx.lineTo(radius, h)
  ctx.quadraticCurveTo(0, h, 0, h - radius)
  ctx.lineTo(0, radius)
  ctx.quadraticCurveTo(0, 0, radius, 0)
  ctx.closePath()
  ctx.clip()

  ctx.fillStyle = side === 'front' ? theme.bg : '#FFFFFF'
  ctx.fillRect(0, 0, w, h)

  if (side === 'front') {
    // Top band accent for slate-split or minimal
    if (card.themePreset === 'slate-split') {
      ctx.fillStyle = theme.band
      ctx.fillRect(0, 0, w, isLandscape ? 140 : 210)
    } else if (card.themePreset === 'minimal-white') {
      ctx.fillStyle = '#1A63DB'
      ctx.fillRect(0, 0, w, 16)
    }

    const headerColor = card.themePreset === 'slate-split' ? '#FFFFFF' : theme.text
    const headerSub = card.themePreset === 'slate-split' ? '#CBD5E1' : theme.muted

    // Brand label
    ctx.fillStyle = headerColor
    ctx.font = '700 32px Inter, Arial, sans-serif'
    ctx.fillText(brand.companyName.toUpperCase(), 48, isLandscape ? 72 : 84)
    ctx.fillStyle = headerSub
    ctx.font = '500 18px Inter, Arial, sans-serif'
    ctx.fillText(brand.tagline, 48, isLandscape ? 102 : 114)

    // Card type badge
    const badgeLabel = card.cardType
    ctx.font = '700 18px Inter, Arial, sans-serif'
    const bw = ctx.measureText(badgeLabel).width + 36
    const bx = w - bw - 44
    const by = isLandscape ? 46 : 56
    ctx.fillStyle = card.themePreset === 'slate-split' ? 'rgba(255,255,255,0.16)' : theme.badgeBg
    ctx.beginPath()
    ctx.roundRect(bx, by, bw, 42, 21)
    ctx.fill()
    ctx.fillStyle = card.themePreset === 'slate-split' ? '#FFFFFF' : theme.badgeText
    ctx.fillText(badgeLabel, bx + 18, by + 27)

    // Photo / monogram
    const px = isLandscape ? 56 : w / 2 - 125
    const py = isLandscape ? 185 : 250
    const ps = isLandscape ? 210 : 250

    ctx.save()
    ctx.beginPath()
    ctx.roundRect(px, py, ps, ps, 28)
    ctx.clip()
    ctx.fillStyle = card.themePreset === 'charcoal-dark' || card.themePreset === 'harchiq-blue'
      ? 'rgba(255,255,255,0.16)'
      : '#F4F4F4'
    ctx.fillRect(px, py, ps, ps)

    let drawnPhoto = false
    if (card.photoDataUrl) {
      try {
        const img = await loadImage(card.photoDataUrl)
        const ratio = Math.max(ps / img.width, ps / img.height) * (card.photoZoom ?? 1)
        const dw = img.width * ratio
        const dh = img.height * ratio
        const dx = px + (ps - dw) / 2
        const dy = py + (ps - dh) * (card.photoFocusY ?? 0.35)
        ctx.drawImage(img, dx, dy, dw, dh)
        drawnPhoto = true
      } catch {
        drawnPhoto = false
      }
    }
    if (!drawnPhoto) {
      const initials = employee.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
      ctx.fillStyle = theme.text
      ctx.font = '700 84px Inter, Arial, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(initials, px + ps / 2, py + ps / 2 + 30)
      ctx.textAlign = 'left'
    }
    ctx.restore()

    // Employee info
    if (isLandscape) {
      ctx.fillStyle = theme.text
      ctx.font = '700 44px Inter, Arial, sans-serif'
      ctx.fillText(employee.name, 312, 245)
      ctx.fillStyle = theme.muted
      ctx.font = '500 24px Inter, Arial, sans-serif'
      ctx.fillText(employee.designation, 312, 288)
      ctx.fillText(employee.department, 312, 326)

      ctx.font = '600 22px Inter, Arial, sans-serif'
      ctx.fillStyle = theme.text
      ctx.fillText(`ID: ${employee.id}`, 312, 396)
      ctx.fillText(`Card: ${card.cardNumber}`, 312, 434)
      ctx.fillStyle = theme.muted
      ctx.font = '500 19px Inter, Arial, sans-serif'
      ctx.fillText(`Valid: ${card.validFrom}  →  ${card.validThru}`, 312, 480)
    } else {
      ctx.textAlign = 'center'
      ctx.fillStyle = theme.text
      ctx.font = '700 44px Inter, Arial, sans-serif'
      ctx.fillText(employee.name, w / 2, 575)
      ctx.fillStyle = theme.muted
      ctx.font = '500 24px Inter, Arial, sans-serif'
      ctx.fillText(employee.designation, w / 2, 620)
      ctx.fillText(employee.department, w / 2, 658)

      ctx.fillStyle = theme.text
      ctx.font = '600 24px Inter, Arial, sans-serif'
      ctx.fillText(`${employee.id}  ·  ${card.cardNumber}`, w / 2, 742)
      ctx.fillStyle = theme.muted
      ctx.font = '500 20px Inter, Arial, sans-serif'
      ctx.fillText(`Valid Thru: ${card.validThru}`, w / 2, 790)
      ctx.textAlign = 'left'
    }

    // Bottom footer strip
    ctx.fillStyle = card.themePreset === 'harchiq-blue' ? theme.band : theme.badgeBg
    ctx.fillRect(0, h - 78, w, 78)
    ctx.fillStyle = card.themePreset === 'slate-split' ? '#0D0D0D' : theme.text
    ctx.font = '600 19px Inter, Arial, sans-serif'
    ctx.fillText(employee.location, 48, h - 32)
    ctx.textAlign = 'right'
    ctx.fillText(`v${card.version} · ${card.status.toUpperCase()}`, w - 48, h - 32)
    ctx.textAlign = 'left'
  } else {
    // BACK SIDE (clean white for clarity & printing)
    ctx.fillStyle = '#0D0D0D'
    ctx.fillRect(0, 0, w, 14)

    ctx.fillStyle = '#0D0D0D'
    ctx.font = '700 26px Inter, Arial, sans-serif'
    ctx.fillText(`${brand.companyName} · Identity Verification`, 48, 72)
    ctx.fillStyle = '#6E6E6E'
    ctx.font = '500 19px Inter, Arial, sans-serif'
    ctx.fillText(brand.addressLine, 48, 108)

    // Deterministic matrix mark
    const matrix = generateDeterministicCodeMatrix(`HQ|${card.cardNumber}|${card.status}`, 15)
    const cell = isLandscape ? 12 : 16
    const gridPx = matrix.length * cell
    const mx = isLandscape ? 64 : (w - gridPx) / 2
    const my = isLandscape ? 168 : 185

    ctx.fillStyle = '#FAFAFA'
    ctx.fillRect(mx - 16, my - 16, gridPx + 32, gridPx + 32)
    ctx.strokeStyle = '#E5E5E5'
    ctx.lineWidth = 2
    ctx.strokeRect(mx - 16, my - 16, gridPx + 32, gridPx + 32)

    ctx.fillStyle = '#0D0D0D'
    matrix.forEach((row, r) => {
      row.forEach((on, c) => {
        if (on) ctx.fillRect(mx + c * cell, my + r * cell, cell - 1, cell - 1)
      })
    })

    const tx = isLandscape ? mx + gridPx + 64 : 64
    let ty = isLandscape ? 196 : my + gridPx + 76

    ctx.fillStyle = '#0D0D0D'
    ctx.font = '600 22px Inter, Arial, sans-serif'
    ctx.fillText(`Card No: ${card.cardNumber}`, tx, ty)
    ty += 38
    ctx.fillStyle = '#525252'
    ctx.font = '500 20px Inter, Arial, sans-serif'
    ctx.fillText(`Valid: ${card.validFrom} to ${card.validThru}`, tx, ty)
    ty += 38
    if (card.accessCardAssetId) {
      ctx.fillText(`Access Tag: ${card.accessCardAssetId}`, tx, ty)
      ty += 38
    }
    if (card.showBloodGroup && card.bloodGroup) {
      ctx.fillText(`Blood Group: ${card.bloodGroup}`, tx, ty)
      ty += 38
    }
    if (card.showEmergencyContact && card.emergencyContactPhone) {
      ctx.fillText(
        `Emergency: ${card.emergencyContactName ? `${card.emergencyContactName} · ` : ''}${card.emergencyContactPhone}`,
        tx,
        ty
      )
      ty += 38
    }

    ctx.fillStyle = '#6E6E6E'
    ctx.font = '400 18px Inter, Arial, sans-serif'
    ctx.fillText(
      card.returnNote || `If found, please return to ${brand.companyName}, ${brand.addressLine}.`,
      48,
      h - 86
    )
    ctx.font = '400 15px Inter, Arial, sans-serif'
    ctx.fillStyle = '#9CA3AF'
    ctx.fillText(
      'Visual verification mark — connect hosted /verify endpoint in production.',
      48,
      h - 46
    )
  }

  // Outer hairline border
  ctx.restore()
  ctx.strokeStyle = '#E5E5E5'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(1.5, 1.5, w - 3, h - 3, radius)
  ctx.stroke()

  return canvas.toDataURL('image/png')
}
