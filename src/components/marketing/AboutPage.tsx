import { ArrowRight, MapPin } from 'lucide-react'
import type { SiteRoute } from './SiteNavbar'

interface AboutPageProps {
  onNavigate: (route: SiteRoute) => void
}

const PRINCIPLES = [
  {
    num: '01',
    title: 'Zero menu-hunting',
    desc: 'People shouldn’t click through seven nested tabs just to approve a leave or find a teammate’s phone number. Every action belongs inside one calm stream.',
  },
  {
    num: '02',
    title: 'Built for English & Hinglish',
    desc: 'Indian workplaces switch naturally between English, Hinglish, and Hindi. Ofc360 understands casual phrasing and common typos without forcing rigid commands.',
  },
  {
    num: '03',
    title: 'Security by default',
    desc: 'Every workspace enforces strict 5-role RBAC. Unverified SSO sign-ins default safely to Pending / Read-Only and never auto-promote to privileged roles.',
  },
  {
    num: '04',
    title: 'Instant live state',
    desc: 'Onboard an employee once and your directory, headcount charts, reporting lines, and 3D orbital org tree update in the same millisecond.',
  },
]

const TEAM = [
  { initials: 'BS', name: 'Banoth Siddarth', role: 'Founder & CEO' },
  { initials: 'VS', name: 'Vinit Sharma', role: 'CTO & Co-Founder' },
  { initials: 'SA', name: 'Sai Arvind Naidu', role: 'COO & Full-Stack Developer' },
  { initials: 'RY', name: 'Rohit Yadav', role: 'DevOps Engineer' },
]

export default function AboutPage({ onNavigate }: AboutPageProps) {
  const go = (route: SiteRoute) => {
    onNavigate(route)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="bg-white">
      {/* Intro */}
      <section className="mx-auto max-w-[960px] px-5 pb-14 pt-16 sm:px-8 md:pt-24">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1 text-[12px] font-medium text-[#525252]">
          <MapPin className="h-3.5 w-3.5 text-[#1A63DB]" />
          <span>Built by EquinoxSphere</span>
        </div>

        <h1 className="mt-6 text-[34px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#0D0D0D] sm:text-[46px]">
          Building the calmest way to run a modern Indian workplace.
        </h1>

        <p className="mt-5 max-w-[680px] text-[15px] leading-relaxed text-[#6E6E6E] sm:text-[17px]">
          Traditional HR software feels like a spreadsheet trapped inside a maze of dropdowns.
          We created Ofc360 in Jaipur with a simple conviction: managing people, payroll, leaves,
          and company structure should feel as effortless as sending a message.
        </p>
      </section>

      {/* Product Principles */}
      <section className="border-y border-[#EDEDED] bg-[#FAFAFA] py-16 md:py-20">
        <div className="mx-auto max-w-[960px] px-5 sm:px-8">
          <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0D0D0D] sm:text-[28px]">
            Our Core Principles
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {PRINCIPLES.map((p) => (
              <div
                key={p.num}
                className="rounded-2xl border border-[#E5E5E5] bg-white p-6"
              >
                <span className="text-[12px] font-semibold tabular-nums text-[#8E8E8E]">
                  {p.num}
                </span>
                <h3 className="mt-2 text-[16px] font-semibold text-[#0D0D0D]">{p.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#6E6E6E]">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team (sample/workspace profiles) */}
      <section className="mx-auto max-w-[960px] px-5 py-16 sm:px-8 md:py-20">
        <div className="max-w-[540px]">
          <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0D0D0D] sm:text-[28px]">
            People behind Ofc360
          </h2>
          <p className="mt-2 text-[14px] text-[#6E6E6E]">
            A focused product and engineering team working across Jaipur HQ and remote Indian hubs.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {TEAM.map((member) => (
            <div
              key={member.name}
              className="rounded-2xl border border-[#E5E5E5] bg-white p-5"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#171717] text-[13px] font-semibold text-white">
                {member.initials}
              </div>
              <h3 className="mt-4 text-[14px] font-semibold text-[#0D0D0D]">{member.name}</h3>
              <p className="mt-0.5 text-[12px] text-[#6E6E6E]">{member.role}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-6">
          <div>
            <h3 className="text-[16px] font-semibold text-[#0D0D0D]">
              Want to see Ofc360 in action?
            </h3>
            <p className="mt-1 text-[13px] text-[#6E6E6E]">
              Try the live conversational HRMS workspace with voice mode and 3D org tree.
            </p>
          </div>
          <button
            type="button"
            onClick={() => go('app')}
            className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#262626]"
          >
            <span>Open Live Workspace</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  )
}
