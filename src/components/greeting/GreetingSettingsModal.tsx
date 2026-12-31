import { ChevronDown, ChevronRight, RefreshCw, Volume2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useHarchiq } from '../../data/harchiqStore'
import {
  resolveSmartGreeting,
  type SimulatedPersonalEvent,
} from '../../lib/greetingEngine'
import type { GreetingLanguage, GreetingTone, UserRole } from '../../types/hrms'

type SimTimeOption =
  | 'live'
  | 'early'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'night'
  | 'nye'
  | 'nyd'
  | 'republic'

function getSimulatedDate(opt: SimTimeOption): Date | undefined {
  if (opt === 'live') return undefined
  if (opt === 'early') return new Date(2026, 11, 30, 6, 30)
  if (opt === 'morning') return new Date(2026, 11, 30, 10, 15)
  if (opt === 'afternoon') return new Date(2026, 11, 30, 14, 0)
  if (opt === 'evening') return new Date(2026, 11, 30, 18, 30)
  if (opt === 'night') return new Date(2026, 11, 30, 22, 45)
  if (opt === 'nye') return new Date(2026, 11, 31, 10, 0)
  if (opt === 'nyd') return new Date(2027, 0, 1, 10, 0)
  if (opt === 'republic') return new Date(2027, 0, 26, 9, 30)
  return undefined
}

interface GreetingSettingsModalProps {
  open: boolean
  onClose: () => void
}

export default function GreetingSettingsModal({ open, onClose }: GreetingSettingsModalProps) {
  const {
    role,
    currentUser,
    employees,
    greetingPrefs,
    updateGreetingPrefs,
    officeOccasions,
    orgBannerNote,
    updateOrgBannerNote,
    leaveRequests,
    accessRequests,
    payrollInputs,
    performanceReviews,
  } = useHarchiq()

  const [seed, setSeed] = useState(0)
  const [lastId, setLastId] = useState<string | undefined>(undefined)
  const [simOpen, setSimOpen] = useState(false)
  const [simTime, setSimTime] = useState<SimTimeOption>('live')
  const [simEvent, setSimEvent] = useState<SimulatedPersonalEvent>('none')
  const [simRole, setSimRole] = useState<UserRole>(role)
  const [ttsMsg, setTtsMsg] = useState<string | null>(null)
  const [bannerText, setBannerText] = useState(orgBannerNote?.message ?? '')
  const [bannerExpiry, setBannerExpiry] = useState(orgBannerNote?.expiresAt ?? '2027-01-05')

  const preview = useMemo(
    () =>
      resolveSmartGreeting({
        role: simOpen ? simRole : role,
        currentUser,
        employees,
        prefs: greetingPrefs,
        occasions: officeOccasions,
        orgBannerNote,
        leaveRequests,
        pendingAccessCount: accessRequests.filter((a) => a.status === 'Pending').length,
        pendingPayrollCount: payrollInputs.filter((p) => p.status === 'Pending').length,
        pendingReviews: performanceReviews,
        now: simOpen ? getSimulatedDate(simTime) : undefined,
        rotationSeed: seed,
        lastGreetingId: lastId,
        simulateEvent: simOpen ? simEvent : 'none',
      }),
    [
      simOpen,
      simRole,
      simTime,
      simEvent,
      role,
      currentUser,
      employees,
      greetingPrefs,
      officeOccasions,
      orgBannerNote,
      leaveRequests,
      accessRequests,
      payrollInputs,
      performanceReviews,
      seed,
      lastId,
    ]
  )

  if (!open) return null

  const spokenPreview = `${preview.headline}${preview.contextLine ? ` ${preview.contextLine}` : ''}`

  const handleTryAnother = () => {
    setLastId(preview.greetingId)
    setSeed((s) => s + 1)
  }

  const handlePreviewVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setTtsMsg('Speech synthesis is not supported in this browser.')
      return
    }
    try {
      window.speechSynthesis.cancel()
      const utter = new SpeechSynthesisUtterance(spokenPreview)
      utter.lang = greetingPrefs.language === 'hi-IN' ? 'hi-IN' : 'en-IN'
      utter.rate = 1.0
      window.speechSynthesis.speak(utter)
      setTtsMsg('Playing voice greeting preview...')
      utter.onend = () => setTtsMsg(null)
    } catch {
      setTtsMsg('Unable to play TTS preview in this environment.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85dvh] w-full max-w-[520px] space-y-4 overflow-y-auto rounded-t-3xl bg-white p-5 pb-[calc(20px+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#EDEDED] pb-3">
          <h3 className="text-[15px] font-semibold text-[#0D0D0D]">Greeting & Language</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#6E6E6E] hover:bg-[#F4F4F4]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live Preview */}
        <div className="rounded-2xl border border-[#EDEDED] bg-[#FAFAFA] p-4 text-center">
          <div className="text-[18px] font-normal text-[#0D0D0D]">{preview.headline}</div>
          {preview.contextLine && (
            <div className="mt-1 text-[12px] text-[#6E6E6E]">{preview.contextLine}</div>
          )}
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            <button
              type="button"
              onClick={handleTryAnother}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
            >
              <RefreshCw className="h-3 w-3" /> Try Another Variant
            </button>
            <button
              type="button"
              onClick={handlePreviewVoice}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] font-medium text-[#525252] hover:bg-[#F4F4F4]"
            >
              <Volume2 className="h-3 w-3" /> Preview Voice
            </button>
          </div>
          {ttsMsg && <div className="mt-1.5 text-[10.5px] text-[#6E6E6E]">{ttsMsg}</div>}
        </div>

        {/* Personal Preferences */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="text-[11.5px] text-[#525252] sm:col-span-2">
            Display Name
            <input
              type="text"
              placeholder={currentUser.name.split(' ')[0]}
              value={greetingPrefs.displayNameOverride ?? ''}
              onChange={(e) => updateGreetingPrefs({ displayNameOverride: e.target.value })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12.5px]"
            />
          </label>
          <label className="text-[11.5px] text-[#525252]">
            Language
            <select
              value={greetingPrefs.language}
              onChange={(e) => updateGreetingPrefs({ language: e.target.value as GreetingLanguage })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12.5px]"
            >
              <option value="en-IN">English (India)</option>
              <option value="hinglish">Hinglish</option>
              <option value="hi-IN">Hindi (हिन्दी)</option>
            </select>
          </label>
          <label className="text-[11.5px] text-[#525252]">
            Tone
            <select
              value={greetingPrefs.tone}
              onChange={(e) => updateGreetingPrefs({ tone: e.target.value as GreetingTone })}
              className="mt-1 w-full rounded-lg border border-[#E5E5E5] bg-white px-2.5 py-2 text-base sm:text-[12.5px]"
            >
              <option value="calm">Calm (ChatGPT style)</option>
              <option value="warm">Warm</option>
              <option value="direct">Direct</option>
            </select>
          </label>
        </div>

        <div className="space-y-2 text-[12px] text-[#404040]">
          {[
            { key: 'showWorkContext' as const, label: 'Show pending work hint below greeting' },
            { key: 'showOccasions' as const, label: 'Show festival & occasion greetings' },
            { key: 'speakOnVoiceOpen' as const, label: 'Speak greeting when opening Voice Mode' },
            { key: 'allowSubtleEmoji' as const, label: 'Allow subtle emoji on birthdays & festivals' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={greetingPrefs[item.key]}
                onChange={(e) => updateGreetingPrefs({ [item.key]: e.target.checked })}
                className="accent-[#0D0D0D]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        {/* HR Admin Optional Org-Wide Greeting Banner */}
        {role === 'hr-admin' && (
          <div className="space-y-2.5 border-t border-[#EDEDED] pt-3.5">
            <div className="text-[12px] font-semibold text-[#0D0D0D]">
              Org-Wide Greeting Note (HR Admin)
            </div>
            <input
              type="text"
              placeholder="e.g., Wishing everyone a great start to 2027!"
              value={bannerText}
              onChange={(e) => setBannerText(e.target.value)}
              className="w-full rounded-lg border border-[#E5E5E5] px-3 py-2 text-base sm:text-[12px]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                type="date"
                value={bannerExpiry}
                onChange={(e) => setBannerExpiry(e.target.value)}
                className="rounded-lg border border-[#E5E5E5] px-2.5 py-1.5 text-base sm:text-[12px]"
              />
              <div className="flex gap-1.5">
                {orgBannerNote && (
                  <button
                    type="button"
                    onClick={() => {
                      updateOrgBannerNote(null)
                      setBannerText('')
                    }}
                    className="rounded-full border border-[#E5E5E5] px-3 py-1.5 text-[11.5px]"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (!bannerText.trim()) return
                    updateOrgBannerNote({
                      message: bannerText.trim(),
                      startsAt: '2026-01-01',
                      expiresAt: bannerExpiry,
                      active: true,
                      updatedByRole: role,
                    })
                  }}
                  className="rounded-full bg-[#1A63DB] px-3.5 py-1.5 text-[11.5px] font-medium text-white"
                >
                  Save Note
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Collapsible Test & Simulate Section */}
        <div className="border-t border-[#EDEDED] pt-3">
          <button
            type="button"
            onClick={() => setSimOpen((v) => !v)}
            className="flex w-full items-center justify-between text-left text-[12px] font-semibold text-[#525252] hover:text-[#0D0D0D]"
          >
            <span>Test & Simulate</span>
            {simOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>

          {simOpen && (
            <div className="mt-3 space-y-3 rounded-xl border border-[#EDEDED] bg-[#FAFAFA] p-3 text-[11.5px]">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <select
                  value={simTime}
                  onChange={(e) => setSimTime(e.target.value as SimTimeOption)}
                  className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1.5 text-[11.5px]"
                >
                  <option value="live">Live Clock</option>
                  <option value="early">Early Morning (06:30)</option>
                  <option value="morning">Morning (10:15)</option>
                  <option value="afternoon">Afternoon (14:00)</option>
                  <option value="evening">Evening (18:30)</option>
                  <option value="night">Late Night (22:45)</option>
                  <option value="nye">New Year’s Eve</option>
                  <option value="nyd">New Year’s Day</option>
                  <option value="republic">Republic Day</option>
                </select>
                <select
                  value={simEvent}
                  onChange={(e) => setSimEvent(e.target.value as SimulatedPersonalEvent)}
                  className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1.5 text-[11.5px]"
                >
                  <option value="none">Event: None</option>
                  <option value="new-joiner">New Joiner</option>
                  <option value="birthday">Birthday Today</option>
                  <option value="anniversary">Anniversary (2 yrs)</option>
                  <option value="welcome-back">Welcome Back</option>
                  <option value="weekend">Weekend Mode</option>
                  <option value="active-org-note">Active Org Note</option>
                  <option value="expired-org-note">Expired Org Note</option>
                </select>
                <select
                  value={simRole}
                  onChange={(e) => setSimRole(e.target.value as UserRole)}
                  className="rounded-lg border border-[#E5E5E5] bg-white px-2 py-1.5 text-[11.5px]"
                >
                  <option value="hr-admin">hr-admin</option>
                  <option value="executive">executive</option>
                  <option value="manager">manager</option>
                  <option value="employee">employee</option>
                  <option value="it-admin">it-admin</option>
                </select>
              </div>

              {/* Live Output Inspector */}
              <div className="space-y-1 rounded-lg border border-[#E5E5E5] bg-white p-2.5 font-mono text-[10.5px] text-[#404040]">
                <div><strong>Rule:</strong> {preview.matchedRule}</div>
                <div><strong>ID:</strong> {preview.greetingId}</div>
                <div><strong>Starters:</strong> {preview.starters.map((s) => s.label).join(' · ')}</div>
                <div><strong>Spoken:</strong> {spokenPreview}</div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSimTime('live')
                    setSimEvent('none')
                    setSimRole(role)
                    setSeed(0)
                  }}
                  className="rounded-full border border-[#E5E5E5] bg-white px-3 py-1 text-[11px] font-medium"
                >
                  Reset to Live Time
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
