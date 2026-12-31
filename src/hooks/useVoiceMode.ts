import { useCallback, useEffect, useRef, useState } from 'react'
import type { VoiceLang } from '../lib/spokenReplies'
import {
  cancelSpeech,
  createRecognitionInstance,
  isSpeechRecognitionSupported,
  startMicMonitor,
  speakText,
  type MicMonitor,
} from '../lib/voiceEngine'

export type VoiceModeState =
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'muted'
  | 'error'
  | 'unsupported'

interface UseVoiceModeOptions {
  open: boolean
  lang: VoiceLang
  onUtterance: (transcript: string) => Promise<string> | string
}

export function useVoiceMode({ open, lang, onUtterance }: UseVoiceModeOptions) {
  const [state, setState] = useState<VoiceModeState>('listening')
  const [userCaption, setUserCaption] = useState('')
  const [assistantCaption, setAssistantCaption] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isMuted, setIsMuted] = useState(false)

  const stateRef = useRef<VoiceModeState>('listening')
  const mutedRef = useRef(false)
  const openRef = useRef(open)
  const langRef = useRef(lang)
  const onUtteranceRef = useRef(onUtterance)
  const micRef = useRef<MicMonitor | null>(null)
  const recRef = useRef<SpeechRecognitionInstance | null>(null)
  const silenceTimerRef = useRef<number | null>(null)
  const restartTimerRef = useRef<number | null>(null)
  const pendingTranscriptRef = useRef('')

  useEffect(() => {
    stateRef.current = state
  }, [state])
  useEffect(() => {
    mutedRef.current = isMuted
  }, [isMuted])
  useEffect(() => {
    openRef.current = open
  }, [open])
  useEffect(() => {
    langRef.current = lang
  }, [lang])
  useEffect(() => {
    onUtteranceRef.current = onUtterance
  }, [onUtterance])

  const clearTimers = useCallback(() => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current)
      restartTimerRef.current = null
    }
  }, [])

  const stopRecognition = useCallback(() => {
    const rec = recRef.current
    recRef.current = null
    if (rec) {
      try {
        rec.onresult = null
        rec.onend = null
        rec.onerror = null
        rec.abort()
      } catch {
        // ignore
      }
    }
  }, [])

  const getAmplitude = useCallback((): number => {
    return micRef.current ? micRef.current.getLevel() : 0
  }, [])

  const handleDispatch = useCallback(
    async (rawText: string) => {
      const text = rawText.trim()
      if (!text || !openRef.current) return

      clearTimers()
      pendingTranscriptRef.current = ''
      // Critically stop recognition BEFORE TTS to prevent self-echo
      stopRecognition()

      setState('thinking')
      setUserCaption(text)

      let spoken = ''
      try {
        spoken = await onUtteranceRef.current(text)
      } catch {
        spoken = 'Sorry, something went wrong processing that command.'
      }

      if (!openRef.current) return

      setAssistantCaption(spoken)
      setState('speaking')

      speakText(spoken, langRef.current, {
        onEnd: () => {
          if (!openRef.current) return
          if (mutedRef.current) {
            setState('muted')
            return
          }
          // Safety delay (~250ms) before reopening mic recognition
          restartTimerRef.current = window.setTimeout(() => {
            if (!openRef.current || mutedRef.current) return
            setState('listening')
          }, 260)
        },
      })
    },
    [clearTimers, stopRecognition]
  )

  const startRecognition = useCallback(() => {
    if (!openRef.current || mutedRef.current) return
    if (!isSpeechRecognitionSupported()) return
    stopRecognition()

    const rec = createRecognitionInstance(langRef.current)
    if (!rec) return
    recRef.current = rec

    let sessionFinal = ''

    rec.onresult = (event) => {
      if (!openRef.current || stateRef.current !== 'listening') return
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i]
        const text = res[0]?.transcript ?? ''
        if (res.isFinal) {
          sessionFinal += `${text} `
        } else {
          interim += text
        }
      }
      const combined = `${sessionFinal}${interim}`.trim()
      pendingTranscriptRef.current = combined
      if (combined) {
        setUserCaption(combined)
        setAssistantCaption('')
        if (silenceTimerRef.current !== null) {
          window.clearTimeout(silenceTimerRef.current)
        }
        // Finalize after ~1.4s of silence
        silenceTimerRef.current = window.setTimeout(() => {
          if (pendingTranscriptRef.current.trim()) {
            void handleDispatch(pendingTranscriptRef.current)
          }
        }, 1400)
      }
    }

    rec.onerror = (e) => {
      if (!openRef.current) return
      if (e.error === 'no-speech' || e.error === 'aborted') return
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        setErrorMessage('Microphone permission blocked. Allow mic access or type below.')
        setState('error')
      }
    }

    rec.onend = () => {
      if (!openRef.current || mutedRef.current) return
      if (stateRef.current === 'listening') {
        restartTimerRef.current = window.setTimeout(() => {
          if (openRef.current && !mutedRef.current && stateRef.current === 'listening') {
            startRecognition()
          }
        }, 200)
      }
    }

    try {
      rec.start()
    } catch {
      // ignore if already started
    }
  }, [handleDispatch, stopRecognition])

  // Restart recognition when entering listening state or changing language
  useEffect(() => {
    if (!open) return
    if (state === 'listening' && !isMuted && isSpeechRecognitionSupported()) {
      startRecognition()
    } else if (state !== 'listening') {
      stopRecognition()
    }
  }, [open, state, isMuted, lang, startRecognition, stopRecognition])

  // Lifecycle: open mic stream on mount/open, strictly dispose everything on close/unmount
  useEffect(() => {
    if (!open) {
      clearTimers()
      stopRecognition()
      cancelSpeech()
      micRef.current?.dispose()
      micRef.current = null
      setIsMuted(false)
      setUserCaption('')
      setAssistantCaption('')
      setErrorMessage(null)
      return
    }

    let cancelled = false

    const init = async () => {
      if (!isSpeechRecognitionSupported()) {
        setState('unsupported')
        setErrorMessage(
          'Live speech recognition is not supported in this browser. Type a prompt or tap a suggestion below to hear Harchiq reply.'
        )
        return
      }

      try {
        const monitor = await startMicMonitor()
        if (cancelled) {
          monitor.dispose()
          return
        }
        micRef.current = monitor
        setErrorMessage(null)
        setState('listening')
      } catch {
        if (cancelled) return
        setErrorMessage(
          'Microphone access was denied or unavailable. Enable mic permissions or type a prompt below.'
        )
        setState('error')
      }
    }

    void init()

    return () => {
      cancelled = true
      clearTimers()
      stopRecognition()
      cancelSpeech()
      micRef.current?.dispose()
      micRef.current = null
    }
  }, [open, clearTimers, stopRecognition])

  const interruptAndListen = useCallback(() => {
    cancelSpeech()
    clearTimers()
    if (!isSpeechRecognitionSupported()) {
      setState('unsupported')
      return
    }
    if (isMuted) {
      setState('muted')
      return
    }
    setState('listening')
  }, [clearTimers, isMuted])

  const toggleMute = useCallback(() => {
    if (stateRef.current === 'unsupported' || stateRef.current === 'error') return
    setIsMuted((prev) => {
      const next = !prev
      if (next) {
        clearTimers()
        stopRecognition()
        cancelSpeech()
        setState('muted')
      } else {
        setState('listening')
      }
      return next
    })
  }, [clearTimers, stopRecognition])

  const submitTextInVoiceMode = useCallback(
    (text: string) => {
      void handleDispatch(text)
    },
    [handleDispatch]
  )

  return {
    state,
    userCaption,
    assistantCaption,
    errorMessage,
    isMuted,
    getAmplitude,
    toggleMute,
    interruptAndListen,
    submitTextInVoiceMode,
  }
}

// Lightweight dictation hook for the inline composer Mic button
export function useQuickDictation(
  lang: VoiceLang,
  onTranscript: (text: string) => void
) {
  const [listening, setListening] = useState(false)
  const recRef = useRef<SpeechRecognitionInstance | null>(null)
  const silenceRef = useRef<number | null>(null)

  const stop = useCallback(() => {
    if (silenceRef.current !== null) {
      window.clearTimeout(silenceRef.current)
      silenceRef.current = null
    }
    const rec = recRef.current
    recRef.current = null
    if (rec) {
      try {
        rec.onresult = null
        rec.onend = null
        rec.onerror = null
        rec.stop()
      } catch {
        // ignore
      }
    }
    setListening(false)
  }, [])

  const toggle = useCallback(() => {
    if (listening) {
      stop()
      return
    }
    if (!isSpeechRecognitionSupported()) {
      onTranscript('Show my dashboard')
      return
    }
    const rec = createRecognitionInstance(lang)
    if (!rec) return
    recRef.current = rec
    let finalChunk = ''

    rec.onresult = (e) => {
      let interim = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0]?.transcript ?? ''
        if (e.results[i].isFinal) finalChunk += `${t} `
        else interim += t
      }
      const combined = `${finalChunk}${interim}`.trim()
      if (combined) {
        onTranscript(combined)
        if (silenceRef.current !== null) window.clearTimeout(silenceRef.current)
        silenceRef.current = window.setTimeout(stop, 2000)
      }
    }

    rec.onerror = () => stop()
    rec.onend = () => stop()

    try {
      rec.start()
      setListening(true)
    } catch {
      stop()
    }
  }, [listening, lang, onTranscript, stop])

  useEffect(() => stop, [stop])

  return { listening, toggle, stop }
}
