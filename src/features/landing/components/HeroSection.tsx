import { ArrowLeftRight, Bot, Boxes, ChevronRight, Package } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroDiorama from '@/assets/hero-diorama.jpg'

const moduleStrip = [
  { label: 'Product Catalog', icon: Package },
  { label: 'Inventory Control', icon: Boxes },
  { label: 'Movement Ledger', icon: ArrowLeftRight },
  { label: 'AI Assistant', icon: Bot },
]

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.06] bg-[var(--app-canvas)]">
      {/* Subtle architectural vertical column lines */}
      <div
        aria-hidden="true"
        className="ops-grid-lines pointer-events-none absolute inset-0"
      />

      {/* Restrained left-edge indigo/violet ambient light matching modl.ai */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-44 top-1/4 h-[520px] w-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.54_0.23_282_/_18%)_0%,oklch(0.58_0.24_304_/_8%)_42%,transparent_72%)] blur-3xl"
      />

      {/* Soft warm undertone behind the diorama focal hub */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6%] top-[36%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,oklch(0.66_0.25_335_/_10%)_0%,oklch(0.65_0.19_38_/_8%)_38%,transparent_70%)] blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-[1280px] px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-12 lg:px-10 lg:pb-20 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Copy column (below artwork on mobile, left on desktop) */}
          <div className="order-2 lg:order-1 lg:col-span-5">
            <p className="ops-fade-up text-[15px] font-normal text-[#9e9aa3]">
              Built for wholesale &amp; distribution,
            </p>

            <h1 className="ops-fade-up ops-fade-up-delay-1 mt-3 font-display text-[46px] font-bold uppercase leading-[0.98] tracking-[0.015em] text-foreground sm:text-[58px] lg:text-[62px]">
              Ready to command
              <br />
              your warehouse{' '}
              <span className="text-[#8e8a94]">&amp; inventory?</span>
            </h1>

            <p className="ops-fade-up ops-fade-up-delay-2 mt-5 max-w-[440px] text-[14.5px] leading-[1.68] text-[#9e9aa3]">
              OpsPilot brings your product catalog, live stock levels, audited
              inventory movements, and an AI operations assistant together in
              one unified workspace.
            </p>

            <div className="ops-fade-up ops-fade-up-delay-3 mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/get-started"
                className="inline-flex h-11 items-center justify-center gap-3 rounded-[4px] bg-primary px-6 text-[13.5px] font-semibold text-primary-foreground shadow-[var(--app-primary-shadow)] transition-all hover:bg-[var(--brand-orange-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <span>Get Started</span>
                <ChevronRight className="size-4" strokeWidth={2.3} />
              </Link>

              <a
                href="#capabilities"
                className="inline-flex h-11 items-center justify-center rounded-[4px] border border-white/[0.16] bg-white/[0.02] px-6 text-[13.5px] font-medium text-[#e6e3e0] transition-all hover:border-white/30 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
              >
                Learn more
              </a>
            </div>
          </div>

          {/* Isometric diorama column (above copy on mobile, right on desktop) */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="ops-float relative mx-auto w-full max-w-[760px]">
              <img
                src={heroDiorama}
                alt="Isometric hexagonal diorama of an AI-connected wholesale warehouse and distribution network"
                className="h-auto w-full select-none object-contain [mask-image:radial-gradient(ellipse_78%_76%_at_50%_52%,black_62%,transparent_100%)]"
              />
            </div>
          </div>
        </div>

        {/* Centered module strip replacing fake client logos */}
        <div className="mt-14 pt-6 text-center sm:mt-16 lg:mt-20">
          <p className="font-display text-[22px] font-bold uppercase tracking-[0.04em] text-foreground sm:text-[26px]">
            Four Core Modules, One Operations Workspace
          </p>

          <div className="mx-auto mt-7 grid max-w-[920px] grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
            {moduleStrip.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center justify-center gap-2.5 text-[#7f7c85] transition-colors hover:text-[#c7c3cb]"
              >
                <Icon className="size-4 shrink-0" strokeWidth={1.75} />
                <span className="font-display text-[15px] font-semibold uppercase tracking-[0.08em]">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
