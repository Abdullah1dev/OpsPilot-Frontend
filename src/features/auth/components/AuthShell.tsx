import type { PropsWithChildren } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

type AuthShellProps = PropsWithChildren<{
  backTo?: string
  backLabel?: string
  maxWidthClass?: string
  className?: string
}>

export function AuthShell({
  children,
  backTo = '/',
  backLabel = 'Back to home',
  maxWidthClass = 'max-w-[460px]',
  className,
}: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[var(--app-canvas)] text-foreground">
      {/* Subtle vertical editorial column lines */}
      <div
        aria-hidden="true"
        className="ops-grid-lines pointer-events-none fixed inset-0"
      />

      {/* Restrained left indigo/violet ambient light */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-40 top-1/4 h-[520px] w-[420px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.54_0.23_282_/_16%)_0%,oklch(0.58_0.24_304_/_7%)_42%,transparent_72%)] blur-3xl"
      />

      {/* Restrained right magenta / warm orange undertone */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-32 bottom-0 h-[440px] w-[420px] rounded-full bg-[radial-gradient(circle,oklch(0.66_0.25_335_/_10%)_0%,oklch(0.65_0.195_36_/_8%)_38%,transparent_72%)] blur-3xl"
      />

      <header className="relative z-10 border-b border-white/[0.06] bg-[var(--app-canvas)]/75 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] w-full max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link
            to="/"
            className="inline-flex items-center font-sans text-[21px] font-semibold tracking-[-0.04em] text-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="OpsPilot home"
          >
            ops<span className="font-light text-muted-foreground">pilot</span>
            <span className="ml-[1px] text-primary">.</span>
          </Link>

          <Link
            to={backTo}
            className="inline-flex items-center gap-2 rounded-[4px] border border-transparent px-2.5 py-1.5 text-[13px] font-medium text-[#b3afb8] transition-colors hover:border-white/[0.08] hover:bg-white/[0.03] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ArrowLeft className="size-3.5" strokeWidth={2} />
            <span>{backLabel}</span>
          </Link>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-12 sm:px-8 sm:py-16">
        <div className={cn('ops-fade-up w-full', maxWidthClass, className)}>
          {children}
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/[0.05] px-5 py-5 text-center text-xs text-[#6d6973]">
        OpsPilot — AI Operations Platform for Wholesale &amp; Distribution
      </footer>
    </div>
  )
}
