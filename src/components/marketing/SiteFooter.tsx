import Ofc360Logo from '../Ofc360Logo'
import type { SiteRoute } from './SiteNavbar'

interface SiteFooterProps {
  onNavigate: (route: SiteRoute) => void
}

export default function SiteFooter({ onNavigate }: SiteFooterProps) {
  const go = (route: SiteRoute) => {
    onNavigate(route)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="border-t border-[#EDEDED] bg-[#FAFAFA]">
      <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => go('home')}
              className="flex items-center gap-2.5 text-left"
            >
              <Ofc360Logo size={30} />
              <span className="text-[15.5px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
                Ofc360
              </span>
            </button>
            <p className="mt-3 max-w-[340px] text-[13px] leading-relaxed text-[#6E6E6E]">
              An intelligent, conversational HRMS built for modern teams. Manage people,
              payroll, attendance, org structure, and access from one unified workspace.
            </p>
            <p className="mt-3 text-[12px] text-[#8E8E8E]">
              A product by EquinoxSphere · hello@ofc360.com
            </p>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold text-[#0D0D0D]">Product</h4>
            <ul className="mt-3 space-y-2 text-[13px] text-[#6E6E6E]">
              <li>
                <button type="button" onClick={() => go('home')} className="hover:text-[#0D0D0D]">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('services')} className="hover:text-[#0D0D0D]">
                  Services
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('pricing')} className="hover:text-[#0D0D0D]">
                  Pricing
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go('app')} className="hover:text-[#0D0D0D]">
                  Open Live Workspace
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[12px] font-semibold text-[#0D0D0D]">Company</h4>
            <ul className="mt-3 space-y-2 text-[13px] text-[#6E6E6E]">
              <li>
                <button type="button" onClick={() => go('about')} className="hover:text-[#0D0D0D]">
                  About Ofc360
                </button>
              </li>
              <li>
                <a href="mailto:hello@ofc360.com" className="hover:text-[#0D0D0D]">
                  Contact Sales
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAEAEA] pt-6 text-[12px] text-[#8E8E8E]">
          <span>© 2026 Ofc360. All rights reserved.</span>
          <span>Built by EquinoxSphere</span>
        </div>
      </div>
    </footer>
  )
}
