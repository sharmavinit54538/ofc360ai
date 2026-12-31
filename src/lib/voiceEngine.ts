import type { VoiceLang } from './spokenReplies'

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
}

export function isSpeechSynthesisSupported(): boolean {
  if (typeof window === 'undefined') return false
  return typeof window.speechSynthesis !== 'undefined'
}

export function createRecognitionInstance(lang: VoiceLang): SpeechRecognitionInstance | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!Ctor) return null
  const rec = new Ctor()
  rec.continuous = true
  rec.interimResults = true
  rec.maxAlternatives = 1
  rec.lang = lang
  return rec
}

export interface MicMonitor {
  stream: MediaStream
  getLevel: () => number
  dispose: () => void
}

export async function startMicMonitor(): Promise<MicMonitor> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone API is unavailable in this browser.')
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  })

  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ctx = new AudioCtx()
  const source = ctx.createMediaStreamSource(stream)
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 256
  analyser.smoothingTimeConstant = 0.78
  source.connect(analyser)

  const data = new Uint8Array(analyser.frequencyBinCount)

  const getLevel = (): number => {
    try {
      analyser.getByteFrequencyData(data)
      let sum = 0
      // Focus on speech frequency range
      const bins = Math.min(data.length, 48)
      for (let i = 2; i < bins; i++) {
        sum += data[i]
      }
      const avg = sum / Math.max(1, bins - 2)
      return Math.min(1, avg / 115)
    } catch {
      return 0
    }
  }

  const dispose = () => {
    try {
      stream.getTracks().forEach((track) => {
        try {
          track.stop()
        } catch {
          // ignore
        }
      })
    } finally {
      source.disconnect()
      if (ctx.state !== 'closed') {
        ctx.close().catch(() => {})
      }
    }
  }

  return { stream, getLevel, dispose }
}

let cachedVoices: SpeechSynthesisVoice[] = []

function loadVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return []
  const list = window.speechSynthesis.getVoices()
  if (list.length > 0) cachedVoices = list
  return cachedVoices
}

if (typeof window !== 'undefined' && isSpeechSynthesisSupported()) {
  loadVoices()
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices()
  }
}

export function pickPreferredVoice(lang: VoiceLang): SpeechSynthesisVoice | null {
  const voices = loadVoices()
  if (voices.length === 0) return null

  const exact = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase())
  if (exact) return exact

  if (lang === 'hi-IN') {
    const hiPrefix = voices.find((v) => v.lang.toLowerCase().startsWith('hi'))
    if (hiPrefix) return hiPrefix
  }

  const enIn = voices.find((v) => v.lang.toLowerCase().startsWith('en-in'))
  if (enIn) return enIn

  const enAny = voices.find((v) => v.lang.toLowerCase().startsWith('en'))
  return enAny ?? voices[0]
}

export function speakText(
  text: string,
  lang: VoiceLang,
  callbacks: { onStart?: () => void; onEnd?: () => void; onError?: () => void }
): void {
  if (!isSpeechSynthesisSupported()) {
    callbacks.onEnd?.()
    return
  }

  try {
    window.speechSynthesis.cancel()
  } catch {
    // ignore
  }

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  utterance.rate = 1.0
  utterance.pitch = 1.0

  const voice = pickPreferredVoice(lang)
  if (voice) utterance.voice = voice

  let finished = false
  const finish = () => {
    if (finished) return
    finished = true
    callbacks.onEnd?.()
  }

  utterance.onstart = () => callbacks.onStart?.()
  utterance.onend = finish
  utterance.onerror = () => {
    callbacks.onError?.()
    finish()
  }

  window.speechSynthesis.speak(utterance)
}

export function cancelSpeech(): void {
  if (!isSpeechSynthesisSupported()) return
  try {
    window.speechSynthesis.cancel()
  } catch {
    // ignore
  }
}
