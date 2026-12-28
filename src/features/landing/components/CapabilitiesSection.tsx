import { ArrowLeftRight, Bot, Boxes, Package, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type Capability = {
  index: string
  title: string
  subtitle: string
  description: string
  highlights: string[]
  icon: LucideIcon
  accentBarClass: string
  iconBoxClass: string
}

const capabilities: Capability[] = [
  {
    index: '01',
    title: 'Product Catalog',
    subtitle: 'Centralized SKU Registry',
    description:
      'Maintain a single accurate catalog of every product your distribution team handles, with structured metadata and conflict-safe updates.',
    highlights: [
      'Create, inspect, and update products with SKU validation',
      'Instant filtering across name, SKU, brand, and category',
      'Structured detail views with timestamps and descriptions',
    ],
    icon: Package,
    accentBarClass: 'from-brand-indigo via-brand-violet to-transparent',
    iconBoxClass: 'border-brand-indigo/35 bg-brand-indigo/12 text-[#a898ff]',
  },
  {
    index: '02',
    title: 'Inventory Control',
    subtitle: 'Live Stock Visibility',
    description:
      'Review current stock positions across your entire catalog with strict separation between on-hand, reserved, and available quantities.',
    highlights: [
      'Per-SKU visibility into on-hand, reserved, and available units',
      'Clear distinction between in-stock and out-of-stock products',
      'Honest partial and restricted-access indicators — never guessed totals',
    ],
    icon: Boxes,
    accentBarClass: 'from-brand-violet via-brand-magenta to-transparent',
    iconBoxClass: 'border-brand-violet/35 bg-brand-violet/15 text-[#df8eff]',
  },
  {
    index: '03',
    title: 'Movement Ledger',
    subtitle: 'Audited Stock History',
    description:
      'Every warehouse stock change is captured chronologically with signed quantities, movement types, performer details, and optional notes.',
    highlights: [
      'Record receipts, issues, and stock adjustments directly',
      'Filter movement history by product, SKU, or movement type',
      'Full visibility into partial request failures during sync',
    ],
    icon: ArrowLeftRight,
    accentBarClass: 'from-brand-orange via-[#f47130]/50 to-transparent',
    iconBoxClass: 'border-primary/40 bg-primary/12 text-[#ff935c]',
  },
  {
    index: '04',
    title: 'AI Operations Assistant',
    subtitle: 'Natural-Language Queries',
    description:
      'Ask operational questions about products, stock availability, and movement history in plain English from inside your workspace.',
    highlights: [
      'Direct integration with your OpsPilot backend query service',
      'Clear single-turn request handling and error transparency',
      'Built-in prompt starters to speed up common lookups',
    ],
    icon: Bot,
    accentBarClass: 'from-brand-magenta via-brand-indigo/50 to-transparent',
    iconBoxClass: 'border-brand-magenta/35 bg-brand-magenta/12 text-[#f08cff]',
  },
]

export function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      className="relative overflow-hidden border-b border-white/[0.06] bg-[var(--app-void)]"
    >
      <div
        aria-hidden="true"
        className="ops-grid-lines pointer-events-none absolute inset-0 opacity-70"
      />

      <div className="relative mx-auto w-full max-w-[1280px] px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <div className="max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
            Platform Capabilities
          </p>
          <h2 className="mt-3 font-display text-[38px] font-bold uppercase leading-[0.98] tracking-[0.02em] text-foreground sm:text-[48px]">
            Engineered for real{' '}
            <span className="text-[#8e8a94]">operations teams</span>
          </h2>
          <p className="mt-4 text-[14.5px] leading-[1.68] text-[#9e9aa3]">
            Every screen connects directly to your existing OpsPilot REST API —
            giving wholesale and distribution teams clear operational control
            without fabricated metrics or hidden state.
          </p>
        </div>

        <div
          id="modules"
          className="mt-12 grid gap-px overflow-hidden rounded-[6px] border border-white/[0.09] bg-white/[0.08] md:grid-cols-2"
        >
          {capabilities.map((item) => {
            const Icon = item.icon

            return (
              <article
                key={item.index}
                className="group relative flex flex-col bg-[var(--app-surface)] p-6 transition-colors duration-200 hover:bg-[var(--app-surface-elevated)] sm:p-8"
              >
                {/* Top directional lighting hairline */}
                <div
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r opacity-75 transition-opacity group-hover:opacity-100',
                    item.accentBarClass,
                  )}
                />

                <div className="flex items-start justify-between gap-4">
                  <div
                    className={cn(
                      'flex size-10 items-center justify-center rounded-[4px] border',
                      item.iconBoxClass,
                    )}
                    aria-hidden="true"
                  >
                    <Icon className="size-5" strokeWidth={1.8} />
                  </div>
                  <span className="font-display text-sm font-semibold tracking-[0.12em] text-[#6d6973]">
                    {item.index}
                  </span>
                </div>

                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  {item.subtitle}
                </p>
                <h3 className="mt-1.5 font-display text-[28px] font-bold uppercase leading-none tracking-[0.02em] text-foreground">
                  {item.title}
                </h3>

                <p className="mt-3 text-[14px] leading-[1.65] text-[#a5a1aa]">
                  {item.description}
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-white/[0.07] pt-5">
                  {item.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-[13px] text-[#cbc7ce]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-[7px] size-1 shrink-0 bg-primary"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
