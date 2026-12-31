import { ArrowRight, Check, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { SiteRoute } from './SiteNavbar'

interface PricingPageProps {
  onNavigate: (route: SiteRoute) => void
}

const FAQS = [
  {
    q: 'Is the Starter plan really free?',
    a: 'Yes. Teams with up to 15 employees can use Ofc360 Starter at ₹0 per month with core directory, leave requests, and the interactive org tree.',
  },
  {
    q: 'Do you support Indian currency (₹) and Hinglish prompts?',
    a: 'Absolutely. All payroll inputs, CTC figures, and payslips use Indian ₹ Lakh/Crore formatting. Both text chat and Voice Mode support English, Hinglish, and Hindi (hi-IN).',
  },
  {
    q: 'How does RBAC security work in Ofc360?',
    a: 'Every request checks the active role across 5 built-in roles (HR Admin, Executive, Manager, Employee, IT Admin). Unauthorized actions are blocked cleanly and unverified SSO sign-ins default to Pending / Read-Only.',
  },
  {
    q: 'Can we try Ofc360 before committing?',
    a: 'Yes—click "Open App" anytime to explore the live interactive workspace directly in your browser.',
  },
]

export default function PricingPage({ onNavigate }: PricingPageProps) {
  const [billing, setBilling] = useState<'annual' | 'monthly'>('annual')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const go = (route: SiteRoute) => {
    onNavigate(route)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const growthPrice = billing === 'annual' ? '₹149' : '₹189'

  const tiers = [
    {
      name: 'Starter',
      price: '₹0',
      unit: 'forever · up to 15 employees',
      desc: 'For small teams replacing spreadsheets with one clean workspace.',
      cta: 'Start Free',
      highlight: false,
      features: [
        'Employee directory & profiles',
        'Conversational HRMS (English & Hinglish)',
        'Daily check-in & leave requests',
        'Interactive Org Tree',
        'Email support',
      ],
    },
    {
      name: 'Growth',
      price: growthPrice,
      unit: 'per employee / month',
      desc: 'For growing Indian companies needing voice mode, payroll, and full RBAC.',
      cta: 'Launch Growth Trial',
      highlight: true,
      features: [
        'Everything in Starter, unlimited employees',
        'Real-time Voice Mode (en-IN & hi-IN)',
        'Payroll inputs & ₹ payslip previews',
        'Full 5-role RBAC permissions',
        'IT asset inventory & SSO request queue',
        'Priority Jaipur support',
      ],
    },
    {
      name: 'Enterprise',
      price: 'Custom',
      unit: 'tailored annual agreement',
      desc: 'For larger organizations needing SAML SSO, ERP sync, and dedicated onboarding.',
      cta: 'Contact Sales',
      highlight: false,
      features: [
        'Everything in Growth',
        'Dedicated SAML / Workspace SSO integration',
        'Custom payroll & accounting exports',
        'Security audit logs & custom SLA',
        'Dedicated onboarding specialist (Jaipur HQ)',
      ],
    },
  ]

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="mx-auto max-w-[1160px] px-5 pb-10 pt-16 text-center sm:px-8 md:pt-24">
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#1A63DB]">
          Pricing
        </p>
        <h1 className="mx-auto mt-3 max-w-[640px] text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#0D0D0D] sm:text-[46px]">
          Simple, transparent pricing in ₹ INR.
        </h1>
        <p className="mx-auto mt-4 max-w-[520px] text-[15px] text-[#6E6E6E] sm:text-[16px]">
          Start free for up to 15 employees. Upgrade only when your team grows—zero hidden setup fees.
        </p>

        {/* Billing Toggle */}
        <div className="mt-8 inline-flex items-center rounded-full border border-[#E5E5E5] bg-[#FAFAFA] p-1">
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
              billing === 'monthly' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            className={`rounded-full px-4 py-1.5 text-[12px] font-medium transition-colors ${
              billing === 'annual' ? 'bg-white text-[#0D0D0D] shadow-sm' : 'text-[#6E6E6E]'
            }`}
          >
            Annual <span className="ml-1 text-[#1A63DB]">Save 20%</span>
          </button>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="mx-auto max-w-[1160px] px-5 pb-16 sm:px-8 md:pb-24">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col rounded-3xl border p-7 ${
                tier.highlight
                  ? 'border-[#0D0D0D] bg-white shadow-[0_14px_40px_rgba(0,0,0,0.08)]'
                  : 'border-[#E5E5E5] bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-[#0D0D0D]">{tier.name}</h2>
                {tier.highlight && (
                  <span className="rounded-full bg-[#0D0D0D] px-2.5 py-0.5 text-[11px] font-medium text-white">
                    Recommended
                  </span>
                )}
              </div>

              <div className="mt-5">
                <span className="text-[36px] font-semibold tracking-[-0.03em] tabular-nums text-[#0D0D0D]">
                  {tier.price}
                </span>
                <p className="mt-1 text-[12px] text-[#6E6E6E]">{tier.unit}</p>
              </div>

              <p className="mt-4 text-[13px] leading-relaxed text-[#6E6E6E]">{tier.desc}</p>

              <button
                type="button"
                onClick={() =>
                  tier.name === 'Enterprise'
                    ? (window.location.href = 'mailto:hello@ofc360.com?subject=Ofc360%20Enterprise%20Inquiry')
                    : go('app')
                }
                className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors ${
                  tier.highlight
                    ? 'bg-[#0D0D0D] text-white hover:bg-[#262626]'
                    : 'border border-[#E5E5E5] bg-white text-[#0D0D0D] hover:bg-[#F4F4F4]'
                }`}
              >
                <span>{tier.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <ul className="mt-6 space-y-2.5 border-t border-[#F4F4F4] pt-5 text-[13px] text-[#525252]">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0D0D0D]" strokeWidth={2.1} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="border-t border-[#EDEDED] bg-[#FAFAFA] py-16 md:py-20">
        <div className="mx-auto max-w-[760px] px-5 sm:px-8">
          <h2 className="text-center text-[24px] font-semibold tracking-[-0.02em] text-[#0D0D0D] sm:text-[28px]">
            Frequently Asked Questions
          </h2>

          <div className="mt-8 divide-y divide-[#E5E5E5] rounded-2xl border border-[#E5E5E5] bg-white">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={item.q} className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left text-[14px] font-medium text-[#0D0D0D]"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#6E6E6E] transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-[13px] leading-relaxed text-[#6E6E6E]">
                      {item.a}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
