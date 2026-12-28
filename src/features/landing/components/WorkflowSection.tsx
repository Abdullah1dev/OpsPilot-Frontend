import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

const workflowSteps = [
  {
    step: '01',
    label: 'Catalog',
    title: 'Structure every SKU',
    description:
      'Add and maintain accurate product definitions including SKU, brand, category, and description.',
  },
  {
    step: '02',
    label: 'Control',
    title: 'Track stock & movements',
    description:
      'Monitor available vs. reserved inventory and log every receipt, issue, or adjustment with notes.',
  },
  {
    step: '03',
    label: 'Assist',
    title: 'Query operations with AI',
    description:
      'Ask natural-language questions against your catalog, stock records, and recorded movement history.',
  },
]

export function WorkflowSection() {
  return (
    <section
      id="workflow"
      className="relative overflow-hidden border-b border-white/[0.06] bg-[var(--app-canvas)]"
    >
      <div
        aria-hidden="true"
        className="ops-grid-lines pointer-events-none absolute inset-0"
      />

      <div className="relative mx-auto w-full max-w-[1280px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-magenta">
              How OpsPilot Works
            </p>
            <h2 className="mt-3 font-display text-[38px] font-bold uppercase leading-[0.98] tracking-[0.02em] text-foreground sm:text-[46px]">
              From catalog to{' '}
              <span className="text-[#8e8a94]">operational clarity</span>
            </h2>
          </div>
          <p className="max-w-sm text-[13.5px] leading-relaxed text-[#9e9aa3]">
            Built around clear operational steps — keeping warehouse data
            structured, auditable, and immediately accessible.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {workflowSteps.map((item) => (
            <div
              key={item.step}
              className="flex flex-col border-t border-white/[0.12] pt-5"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-bold tracking-[0.14em] text-primary">
                  {item.step}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7f7c85]">
                  {item.label}
                </span>
              </div>
              <h3 className="mt-4 font-display text-[26px] font-bold uppercase leading-none tracking-[0.02em] text-foreground">
                {item.title}
              </h3>
              <p className="mt-3 text-[13.5px] leading-[1.65] text-[#9e9aa3]">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Closing CTA band */}
        <div className="relative mt-20 overflow-hidden rounded-[6px] border border-white/[0.1] bg-[var(--app-surface)] px-6 py-12 sm:px-10 sm:py-14 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,oklch(0.54_0.23_282_/_22%),transparent_70%)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,oklch(0.65_0.195_36_/_18%),transparent_70%)] blur-2xl"
          />

          <div className="relative max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              Get Access
            </p>
            <h2 className="mt-2 font-display text-[36px] font-bold uppercase leading-[0.98] tracking-[0.02em] text-foreground sm:text-[44px]">
              Enter your operations{' '}
              <span className="text-[#8e8a94]">workspace</span>
            </h2>
            <p className="mt-3 text-[14px] leading-relaxed text-[#9e9aa3]">
              Continue to OpsPilot to manage products, monitor live stock
              quantities, record movements, and query the AI assistant.
            </p>
          </div>

          <div className="relative mt-7 shrink-0 lg:mt-0">
            <Link
              to="/get-started"
              className="inline-flex h-11 items-center justify-center gap-3 rounded-[4px] bg-primary px-7 text-[13.5px] font-semibold text-primary-foreground shadow-[var(--app-primary-shadow)] transition-all hover:bg-[var(--brand-orange-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <span>Get Started</span>
              <ChevronRight className="size-4" strokeWidth={2.3} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
