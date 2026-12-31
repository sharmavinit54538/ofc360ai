import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import Ofc360Logo from '../Ofc360Logo'

export type SiteRoute = 'home' | 'about' | 'services' | 'pricing' | 'app'

const NAV_LINKS: { id: Exclude<SiteRoute, 'app'>; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'pricing', label: 'Pricing' },
]

interface SiteNavbarProps {
  activeRoute: SiteRoute
  onNavigate: (route: SiteRoute) => void
}

export default function SiteNavbar({ activeRoute, onNavigate }: SiteNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const go = (route: SiteRoute) => {
    onNavigate(route)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#EDEDED] bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between px-5 sm:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-80"
        >
          <Ofc360Logo size={30} />
          <span className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
            Ofc360
          </span>
        </button>

        {/* Center Nav Links (Desktop) */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = activeRoute === link.id
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => go(link.id)}
                className={`rounded-full px-3.5 py-1.5 text-[13px] transition-colors ${
                  active
                    ? 'bg-[#F4F4F4] font-medium text-[#0D0D0D]'
                    : 'text-[#6E6E6E] hover:bg-[#FAFAFA] hover:text-[#0D0D0D]'
                }`}
              >
                {link.label}
              </button>
            )
          })}
        </nav>

        {/* Right CTA */}
        <div className="hidden items-center gap-2.5 md:flex">
          <button
            type="button"
            onClick={() => go('app')}
            className="rounded-full bg-[#0D0D0D] px-4 py-2 text-[13px] font-medium text-white transition-all hover:bg-[#262626]"
          >
            Open App
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EDEDED] text-[#0D0D0D] md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-[#EDEDED] bg-white px-5 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = activeRoute === link.id
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => go(link.id)}
                  className={`rounded-xl px-3 py-2.5 text-left text-[14px] ${
                    active ? 'bg-[#F4F4F4] font-medium text-[#0D0D0D]' : 'text-[#525252]'
                  }`}
                >
                  {link.label}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => go('app')}
              className="mt-2 rounded-full bg-[#0D0D0D] px-4 py-2.5 text-center text-[13px] font-medium text-white"
            >
              Open App
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
