import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { TRUST_CONFIG } from '../../data/trustConfig'
import type { TrustTabId } from '../../types/hrms'
import DataControlsTab, { CONTROLS_TOC } from './DataControlsTab'
import PrivacyTab, { PRIVACY_TOC } from './PrivacyTab'
import SecurityTab, { SECURITY_TOC } from './SecurityTab'
import TermsTab, { TERMS_TOC } from './TermsTab'

const TABS: { id: TrustTabId; label: string }[] = [
  { id: 'security', label: 'Security' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms & Conditions' },
  { id: 'controls', label: 'My Data & Controls' },
]

interface TrustCenterModalProps {
  open: boolean
  activeTab: TrustTabId
  onTabChange: (tab: TrustTabId) => void
  onClose: () => void
}

export default function TrustCenterModal({
  open,
  activeTab,
  onTabChange,
  onClose,
}: TrustCenterModalProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [activeSection, setActiveSection] = useState('')

  const toc =
    activeTab === 'security'
      ? SECURITY_TOC
      : activeTab === 'privacy'
      ? PRIVACY_TOC
      : activeTab === 'terms'
      ? TERMS_TOC
      : CONTROLS_TOC

  useEffect(() => {
    if (!open) return
    setActiveSection(toc[0]?.id ?? '')
    scrollRef.current?.scrollTo({ top: 0 })
  }, [open, activeTab, toc])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Lightweight scroll-spy for sticky TOC
  useEffect(() => {
    if (!open) return
    const container = scrollRef.current
    if (!container) return
    const onScroll = () => {
      const top = container.scrollTop + 140
      let current = toc[0]?.id ?? ''
      for (const item of toc) {
        const el = document.getElementById(item.id)
        if (el && el.offsetTop <= top) current = item.id
      }
      setActiveSection(current)
    }
    container.addEventListener('scroll', onScroll, { passive: true })
    return () => container.removeEventListener('scroll', onScroll)
  }, [open, toc])

  const jumpTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setActiveSection(id)
  }

  if (!open) return null

  return (
    <div className="trust-print-root fixed inset-0 z-50 flex h-dvh flex-col bg-white text-[#0D0D0D]">
      {/* Slim Top Bar (2-row on mobile, 1-row on desktop) */}
      <header className="trust-no-print shrink-0 border-b border-[#EDEDED] bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1160px] items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-medium text-[#0D0D0D] transition-colors hover:bg-[#F4F4F4]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Ofc360</span>
            <span className="sm:hidden">Back</span>
          </button>

          {/* Desktop Inline Underline Tabs */}
          <nav className="hidden items-center gap-2 lg:flex">
            {TABS.map((t) => {
              const active = activeTab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTabChange(t.id)}
                  className={`relative shrink-0 whitespace-nowrap px-2.5 py-4 text-[13px] transition-colors ${
                    active ? 'font-medium text-[#0D0D0D]' : 'text-[#6E6E6E] hover:text-[#0D0D0D]'
                  }`}
                >
                  {t.label}
                  {active && (
                    <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#1A63DB]" />
                  )}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Mobile/Tablet Scrollable Tab Bar */}
        <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto border-t border-[#F4F4F4] px-3 lg:hidden">
          {TABS.map((t) => {
            const active = activeTab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTabChange(t.id)}
                className={`relative shrink-0 whitespace-nowrap px-3 py-3 text-[13px] transition-colors ${
                  active ? 'font-medium text-[#0D0D0D]' : 'text-[#6E6E6E]'
                }`}
              >
                {t.label}
                {active && (
                  <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#1A63DB]" />
                )}
              </button>
            )
          })}
        </nav>
      </header>

      {/* Scrollable Reading Container */}
      <div ref={scrollRef} className="harchiq-scroll flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[1060px] px-5 py-8 sm:px-8 md:py-12">
          {/* Document Meta Strip */}
          <div className="mb-8 flex flex-wrap items-center gap-2 border-b border-[#EDEDED] pb-4 text-[11px] text-[#6E6E6E]">
            <span>Version {TRUST_CONFIG.version}</span>
            <span>·</span>
            <span>Last Updated: {TRUST_CONFIG.lastUpdated}</span>
            <span>·</span>
            <span>Jurisdiction: {TRUST_CONFIG.hqLocation}</span>
            {TRUST_CONFIG.isDraftForReview && (
              <span className="ml-auto rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 font-medium text-[#B45309]">
                Draft pending legal review
              </span>
            )}
          </div>

          {/* Mobile Jump-to-Section Dropdown */}
          <div className="trust-no-print mb-6 lg:hidden">
            <select
              value={activeSection}
              onChange={(e) => jumpTo(e.target.value)}
              className="w-full rounded-xl border border-[#E5E5E5] bg-[#F9F9F8] px-3 py-2 text-[13px] text-[#0D0D0D] focus:border-[#1A63DB] focus:outline-none"
            >
              {toc.map((item) => (
                <option key={item.id} value={item.id}>
                  Jump to: {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-start gap-12">
            {/* Desktop Sticky Left TOC */}
            <aside className="trust-no-print sticky top-8 hidden w-[220px] shrink-0 lg:block">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#8E8E8E]">
                On this page
              </div>
              <nav className="space-y-1">
                {toc.map((item) => {
                  const active = activeSection === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpTo(item.id)}
                      className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                        active
                          ? 'bg-[#EFF6FF] font-medium text-[#1A63DB]'
                          : 'text-[#6E6E6E] hover:bg-[#F4F4F4] hover:text-[#0D0D0D]'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </nav>
            </aside>

            {/* Main Readable Column */}
            <article className="min-w-0 max-w-[740px] flex-1 pb-20">
              {activeTab === 'security' && <SecurityTab />}
              {activeTab === 'privacy' && (
                <PrivacyTab onOpenControls={() => onTabChange('controls')} />
              )}
              {activeTab === 'terms' && <TermsTab />}
              {activeTab === 'controls' && <DataControlsTab />}
            </article>
          </div>
        </div>
      </div>
    </div>
  )
}
