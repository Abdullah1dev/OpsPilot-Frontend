import { useState } from 'react'
import { ChevronRight, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navLinks = [
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Modules', href: '#modules' },
  { label: 'Workflow', href: '#workflow' },
]

export function LandingNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[var(--app-canvas)]/88 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="OpsPilot home"
        >
          <span className="font-sans text-[21px] font-semibold tracking-[-0.04em] text-foreground transition-opacity group-hover:opacity-90">
            ops<span className="font-light text-muted-foreground">pilot</span>
            <span className="ml-[1px] text-primary">.</span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-9 md:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] font-medium text-[#cbc7ce] transition-colors hover:text-foreground focus-visible:outline-none focus-visible:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/get-started"
            className="inline-flex h-9 items-center gap-2 rounded-[4px] border border-primary/50 bg-transparent px-4 text-[13px] font-medium text-foreground transition-all hover:border-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            <span>Get Started</span>
            <ChevronRight className="size-3.5 text-primary" strokeWidth={2.2} />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          className="flex size-10 items-center justify-center rounded-[4px] text-foreground transition-colors hover:bg-white/[0.06] md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="size-5" />
          ) : (
            <span className="flex w-5 flex-col items-end gap-[5px]" aria-hidden="true">
              <span className="h-[1.5px] w-5 bg-foreground" />
              <span className="h-[1.5px] w-3.5 bg-foreground" />
              <span className="h-[1.5px] w-4.5 bg-foreground" />
            </span>
          )}
        </button>
      </div>

      <div
        className={cn(
          'overflow-hidden border-t border-white/[0.06] bg-[var(--app-void)]/95 backdrop-blur-md transition-[max-height,opacity] duration-200 md:hidden',
          mobileMenuOpen ? 'max-h-72 opacity-100' : 'max-h-0 opacity-0 border-t-transparent',
        )}
      >
        <div className="flex flex-col gap-1 px-5 py-4">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-[4px] px-2 py-2.5 text-sm font-medium text-[#cbc7ce] transition-colors hover:bg-white/[0.04] hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
          <Link
            to="/get-started"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-2 inline-flex h-10 items-center justify-center gap-2 rounded-[4px] bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[var(--app-primary-shadow)] transition-colors hover:bg-[var(--brand-orange-hover)]"
          >
            <span>Get Started</span>
            <ChevronRight className="size-4" strokeWidth={2.2} />
          </Link>
        </div>
      </div>
    </header>
  )
}
