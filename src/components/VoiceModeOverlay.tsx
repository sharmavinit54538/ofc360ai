import {
  ArrowUp,
  Captions,
  MessageSquare,
  Mic,
  MicOff,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useVoiceMode, type VoiceModeState } from '../hooks/useVoiceMode'
import type { VoiceLang } from '../lib/spokenReplies'

const FALLBACK_CHIPS = [
  'Show my dashboard',
  'Search Priya',
  'Add a new employee',
  'View Org Tree',
]

interface VoiceModeOverlayProps {
  open: boolean
  lang: VoiceLang
  onClose: () => void
  onOpenInChat: () => void
  onVoiceUtterance: (transcript: string) => Promise<string> | string
  latestWidget?: ReactNode
  latestWidgetLabel?: string
}

function getStateLabel(state: VoiceModeState, lang: VoiceLang): string {
  const hi = lang === 'hi-IN'
  switch (state) {
    case 'listening':
      return hi ? 'सुन रहा हूँ...' : 'Listening...'
    case 'thinking':
      return hi ? 'सोच रहा हूँ...' : 'Thinking...'
    case 'speaking':
      return hi
        ? 'बोल रहा हूँ... (रोकने के लिए ऑर्ब टैप करें)'
        : 'Speaking... (tap orb to interrupt)'
    case 'muted':
      return hi ? 'माइक्रोफोन म्यूट है' : 'Microphone muted'
    case 'error':
      return hi ? 'माइक उपलब्ध नहीं है' : 'Microphone unavailable'
    case 'unsupported':
      return hi ? 'टाइप करके पूछें' : 'Voice fallback ready'
  }
}

export default function VoiceModeOverlay({
  open,
  lang,
  onClose,
  onOpenInChat,
  onVoiceUtterance,
  latestWidget,
  latestWidgetLabel,
}: VoiceModeOverlayProps) {
  const [showCaptions, setShowCaptions] = useState(true)
  const [peekOpen, setPeekOpen] = useState(false)
  const [fallbackInput, setFallbackInput] = useState('')
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const {
    state,
    userCaption,
    assistantCaption,
    errorMessage,
    isMuted,
    getAmplitude,
    toggleMute,
    interruptAndListen,
    submitTextInVoiceMode,
  } = useVoiceMode({
    open,
    lang,
    onUtterance: onVoiceUtterance,
  })

  // Keyboard shortcuts: Esc closes Voice Mode; Space interrupts or toggles mute
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const inInput = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA'
      if (e.key === 'Escape') {
        e.preventDefault()
        if (peekOpen) setPeekOpen(false)
        else onClose()
        return
      }
      if (e.key === ' ' && !inInput) {
        e.preventDefault()
        if (state === 'speaking') interruptAndListen()
        else if (state === 'listening' || state === 'muted') toggleMute()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, state, peekOpen, onClose, interruptAndListen, toggleMute])

  // Audio-reactive Canvas 2D fluid organic orb
  useEffect(() => {
    if (!open) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const size = 320
    canvas.width = size * dpr
    canvas.height = size * dpr
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    let rafId = 0
    let smoothAmp = 0
    let t = 0

    const drawBlob = (
      cx: number,
      cy: number,
      baseR: number,
      wobble: number,
      phase: number,
      speed: number
    ) => {
      ctx.beginPath()
      const steps = 64
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2
        const n =
          Math.sin(a * 3 + t * speed + phase) * wobble * 0.6 +
          Math.cos(a * 5 - t * speed * 1.2 + phase) * wobble * 0.4
        const r = baseR + n
        const x = cx + Math.cos(a) * r
        const y = cy + Math.sin(a) * r
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
    }

    const tick = () => {
      t += 0.025
      const rawAmp =
        state === 'listening'
          ? getAmplitude()
          : state === 'speaking'
          ? 0.28 + Math.abs(Math.sin(t * 4.2)) * 0.34 + Math.sin(t * 9.1) * 0.08
          : 0
      smoothAmp += (rawAmp - smoothAmp) * 0.16

      ctx.clearRect(0, 0, size, size)
      const cx = size / 2
      const cy = size / 2

      if (state === 'error' || state === 'unsupported') {
        // Calm static outline orb
        ctx.strokeStyle = '#D4D4D4'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(cx, cy, 88, 0, Math.PI * 2)
        ctx.stroke()

        const grad = ctx.createRadialGradient(cx - 24, cy - 28, 12, cx, cy, 90)
        grad.addColorStop(0, '#FFFFFF')
        grad.addColorStop(1, '#F4F4F5')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(cx, cy, 86, 0, Math.PI * 2)
        ctx.fill()
      } else if (state === 'muted') {
        // Soft desaturated grey orb
        const grad = ctx.createRadialGradient(cx - 28, cy - 30, 14, cx, cy, 96)
        grad.addColorStop(0, '#F3F4F6')
        grad.addColorStop(0.55, '#D1D5DB')
        grad.addColorStop(1, '#9CA3AF')
        drawBlob(cx, cy, 84 + Math.sin(t * 1.1) * 2, 3, 0, 0.8)
        ctx.fillStyle = grad
        ctx.fill()
      } else {
        const baseR = 86 + smoothAmp * 26 + Math.sin(t * 1.6) * 2.5
        const wobble = state === 'thinking' ? 6 : 4 + smoothAmp * 11

        // Outer soft halo ripple
        const haloR = baseR + 22 + smoothAmp * 20
        const halo = ctx.createRadialGradient(cx, cy, baseR * 0.65, cx, cy, haloR)
        halo.addColorStop(0, 'rgba(96, 165, 250, 0.28)')
        halo.addColorStop(1, 'rgba(219, 234, 254, 0)')
        ctx.fillStyle = halo
        ctx.beginPath()
        ctx.arc(cx, cy, haloR, 0, Math.PI * 2)
        ctx.fill()

        // Main sky-to-royal blue fluid sphere
        const grad = ctx.createRadialGradient(
          cx - baseR * 0.28,
          cy - baseR * 0.32,
          baseR * 0.12,
          cx,
          cy,
          baseR * 1.05
        )
        grad.addColorStop(0, '#EFF6FF')
        grad.addColorStop(0.32, '#93C5FD')
        grad.addColorStop(0.68, '#3B82F6')
        grad.addColorStop(1, '#1A63DB')

        drawBlob(cx, cy, baseR, wobble, 0, state === 'speaking' ? 2.4 : 1.1)
        ctx.fillStyle = grad
        ctx.fill()

        // Secondary translucent inner highlight layer
        ctx.save()
        ctx.globalAlpha = 0.32
        drawBlob(cx + Math.sin(t * 1.3) * 8, cy - Math.cos(t * 1.1) * 6, baseR * 0.72, wobble * 0.9, 2.1, 1.6)
        ctx.fillStyle = '#DBEAFE'
        ctx.fill()
        ctx.restore()

        // Translucent rotating ring while thinking
        if (state === 'thinking') {
          ctx.save()
          ctx.translate(cx, cy)
          ctx.rotate(t * 2.6)
          ctx.strokeStyle = 'rgba(26, 99, 219, 0.45)'
          ctx.lineWidth = 2.5
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.arc(0, 0, baseR + 14, 0, Math.PI * 0.75)
          ctx.stroke()
          ctx.restore()
        }
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [open, state, getAmplitude])

  if (!open) return null

  const activeCaption =
    state === 'speaking' || state === 'thinking'
      ? assistantCaption || userCaption
      : userCaption

  const handleFallbackSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!fallbackInput.trim()) return
    submitTextInVoiceMode(fallbackInput)
    setFallbackInput('')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex h-dvh w-full flex-col items-center justify-between overflow-x-clip bg-white px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-[calc(12px+env(safe-area-inset-top))] sm:px-6"
      role="dialog"
      aria-modal="true"
      aria-label="Ofc360 Live Voice Mode"
    >
      {/* Center Audio-Reactive Orb + State + Captions */}
      <div className="flex w-full max-w-[640px] flex-1 flex-col items-center justify-center">
        <button
          type="button"
          onClick={() => {
            if (state === 'speaking') interruptAndListen()
          }}
          className={`relative flex items-center justify-center rounded-full focus:outline-none ${
            state === 'speaking' ? 'cursor-pointer' : 'cursor-default'
          }`}
          aria-label={state === 'speaking' ? 'Tap to interrupt Ofc360' : 'Voice orb'}
        >
          <canvas
            ref={canvasRef}
            className="block max-h-[42dvh] max-w-[clamp(156px,65vw,320px)] aspect-square"
          />
        </button>

        <div className="mt-4 text-[14px] font-medium text-[#525252]">
          {getStateLabel(state, lang)}
        </div>

        {/* Live Captions (1-2 clean lines) */}
        {showCaptions && activeCaption && (
          <p className="mt-3 max-w-[500px] text-center text-[15px] leading-relaxed text-[#0D0D0D]/80 line-clamp-2">
            {activeCaption}
          </p>
        )}

        {/* Actionable error / unsupported fallback */}
        {(state === 'error' || state === 'unsupported') && (
          <div className="mt-5 w-full max-w-[460px] space-y-3 text-center">
            {errorMessage && (
              <p className="text-[12px] leading-relaxed text-[#6E6E6E]">{errorMessage}</p>
            )}
            <form
              onSubmit={handleFallbackSubmit}
              className="flex items-center gap-2 rounded-full border border-[#E5E5E5] bg-white px-3.5 py-1.5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
            >
              <input
                type="text"
                value={fallbackInput}
                onChange={(e) => setFallbackInput(e.target.value)}
                placeholder="Type a prompt to hear Ofc360 reply..."
                className="min-w-0 flex-1 bg-transparent text-[13px] text-[#0D0D0D] placeholder-[#8E8E8E] focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1A63DB] text-white hover:bg-[#1554BE]"
                aria-label="Send voice fallback prompt"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </form>
            <div className="flex flex-wrap justify-center gap-1.5">
              {FALLBACK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => submitTextInVoiceMode(chip)}
                  className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[12px] text-[#525252] transition-colors hover:border-[#171717] hover:text-[#0D0D0D]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Smart Inline Widget Peek Chip */}
        {latestWidget && (
          <div className="mt-5">
            <button
              type="button"
              onClick={() => setPeekOpen((v) => !v)}
              className="rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-1.5 text-[12px] font-medium text-[#0D0D0D] transition-colors hover:border-[#171717] hover:bg-white"
            >
              {peekOpen ? 'Hide card' : `View card · ${latestWidgetLabel ?? 'Result'}`}
            </button>
          </div>
        )}
      </div>

      {/* Collapsible Inline Widget Preview Panel (Bottom sheet on mobile) */}
      {peekOpen && latestWidget && (
        <div className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[75dvh] overflow-y-auto rounded-t-3xl border border-[#E5E5E5] bg-white p-4 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-[0_18px_56px_rgba(0,0,0,0.16)] harchiq-scroll animate-harchiq-rise md:inset-x-4 md:bottom-24 md:max-h-[55dvh] md:max-w-[760px] md:rounded-2xl md:p-3">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#E5E5E5] md:hidden" />
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-[12px] font-semibold text-[#0D0D0D]">
              {latestWidgetLabel ?? 'Live Widget'}
            </span>
            <button
              type="button"
              onClick={() => setPeekOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#6E6E6E] hover:bg-[#F4F4F4]"
              aria-label="Close preview card"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {latestWidget}
        </div>
      )}

      {/* Bottom Floating Circular Control Dock */}
      <div className="flex items-center justify-center gap-4 pb-2">
        <button
          type="button"
          onClick={toggleMute}
          title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          className={`flex h-[52px] w-[52px] items-center justify-center rounded-full transition-colors ${
            isMuted
              ? 'bg-[#FEE2E2] text-[#DC2626] hover:bg-[#FECACA]'
              : 'bg-[#F4F4F4] text-[#0D0D0D] hover:bg-[#E8E8E8]'
          }`}
        >
          {isMuted ? (
            <MicOff className="h-5 w-5" strokeWidth={1.85} />
          ) : (
            <Mic className="h-5 w-5" strokeWidth={1.85} />
          )}
        </button>

        <button
          type="button"
          onClick={() => setShowCaptions((v) => !v)}
          title={showCaptions ? 'Hide captions' : 'Show captions'}
          aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
          className={`flex h-[52px] w-[52px] items-center justify-center rounded-full transition-colors ${
            showCaptions
              ? 'bg-[#171717] text-white hover:bg-[#2F2F2F]'
              : 'bg-[#F4F4F4] text-[#0D0D0D] hover:bg-[#E8E8E8]'
          }`}
        >
          <Captions className="h-5 w-5" strokeWidth={1.85} />
        </button>

        <button
          type="button"
          onClick={onOpenInChat}
          title="Open in chat"
          aria-label="Open in chat"
          className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#F4F4F4] text-[#0D0D0D] transition-colors hover:bg-[#E8E8E8]"
        >
          <MessageSquare className="h-5 w-5" strokeWidth={1.85} />
        </button>

        <button
          type="button"
          onClick={onClose}
          title="End voice session"
          aria-label="End voice session"
          className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#171717] text-white transition-colors hover:bg-[#2F2F2F]"
        >
          <X className="h-5 w-5" strokeWidth={2} />
        </button>
      </div>
    </div>
  )
}
