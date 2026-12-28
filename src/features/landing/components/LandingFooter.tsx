import { Link } from 'react-router-dom'

export function LandingFooter() {
  return (
    <footer className="bg-[var(--app-void)]">
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-5 py-12 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              to="/"
              className="inline-flex items-center font-sans text-[19px] font-semibold tracking-[-0.04em] text-foreground"
            >
              ops<span className="font-light text-muted-foreground">pilot</span>
              <span className="ml-[1px] text-primary">.</span>
            </Link>
            <p className="mt-1.5 text-xs text-[#7f7c85]">
              AI Operations Platform for Wholesale &amp; Distribution
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-6">
            <a
              href="#capabilities"
              className="text-xs font-medium text-[#9e9aa3] transition-colors hover:text-foreground"
            >
              Capabilities
            </a>
            <a
              href="#modules"
              className="text-xs font-medium text-[#9e9aa3] transition-colors hover:text-foreground"
            >
              Modules
            </a>
            <a
              href="#workflow"
              className="text-xs font-medium text-[#9e9aa3] transition-colors hover:text-foreground"
            >
              Workflow
            </a>
            <Link
              to="/get-started"
              className="text-xs font-medium text-primary transition-colors hover:text-[var(--brand-orange-hover)]"
            >
              Get Started
            </Link>
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/[0.06] pt-6 text-xs text-[#6d6973] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 OpsPilot. All rights reserved.</p>
          <p>Connected directly to the OpsPilot Operations API.</p>
        </div>
      </div>
    </footer>
  )
}
