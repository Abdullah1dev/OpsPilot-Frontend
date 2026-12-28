import { ChevronRight, LogIn, UserPlus } from 'lucide-react'
import { Link, Navigate } from 'react-router-dom'
import { AuthShell } from '@/features/auth/components/AuthShell'
import { useAuth } from '@/features/auth/hooks/useAuth'

export function GetStartedPage() {
  const { status } = useAuth()

  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <AuthShell backTo="/" backLabel="Back to home" maxWidthClass="max-w-[780px]">
      <div className="text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
          Workspace Access
        </p>
        <h1 className="mt-3 font-display text-[42px] font-bold uppercase leading-[0.98] tracking-[0.02em] text-foreground sm:text-[52px]">
          Welcome to <span className="text-[#8e8a94]">OpsPilot</span>
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-[14.5px] leading-[1.65] text-[#9e9aa3]">
          Sign in to access your existing operations workspace, or create a new
          account to get started with wholesale and distribution management.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {/* Existing user — Sign In */}
        <div className="group relative flex flex-col overflow-hidden rounded-[6px] border border-white/[0.1] bg-[var(--app-surface)] p-6 shadow-[var(--app-card-shadow)] transition-all hover:border-primary/45 hover:bg-[var(--app-surface-elevated)] sm:p-7">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-brand-orange via-[#f47130]/60 to-transparent"
          />

          <div className="flex size-10 items-center justify-center rounded-[4px] border border-primary/40 bg-primary/12 text-[#ff935c]">
            <LogIn className="size-5" strokeWidth={1.85} />
          </div>

          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Existing User
          </p>
          <h2 className="mt-1 font-display text-[28px] font-bold uppercase leading-none tracking-[0.02em] text-foreground">
            Sign In
          </h2>
          <p className="mt-3 flex-1 text-[13.5px] leading-[1.6] text-[#9e9aa3]">
            Continue to your dashboard to manage products, review stock levels,
            record movements, and query the AI assistant.
          </p>

          <Link
            to="/login"
            className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-[4px] bg-primary px-5 text-[13.5px] font-semibold text-primary-foreground shadow-[var(--app-primary-shadow)] transition-colors hover:bg-[var(--brand-orange-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <span>Sign In</span>
            <ChevronRight className="size-4" strokeWidth={2.3} />
          </Link>
        </div>

        {/* New user — Create Account */}
        <div className="group relative flex flex-col overflow-hidden rounded-[6px] border border-white/[0.1] bg-[var(--app-surface)] p-6 shadow-[var(--app-card-shadow)] transition-all hover:border-brand-violet/50 hover:bg-[var(--app-surface-elevated)] sm:p-7">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-brand-indigo via-brand-magenta/80 to-transparent"
          />

          <div className="flex size-10 items-center justify-center rounded-[4px] border border-brand-violet/35 bg-brand-violet/15 text-[#df8eff]">
            <UserPlus className="size-5" strokeWidth={1.85} />
          </div>

          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            New User
          </p>
          <h2 className="mt-1 font-display text-[28px] font-bold uppercase leading-none tracking-[0.02em] text-foreground">
            Create Account
          </h2>
          <p className="mt-3 flex-1 text-[13.5px] leading-[1.6] text-[#9e9aa3]">
            Register a new OpsPilot account using your work email to access the
            operations platform.
          </p>

          <Link
            to="/signup"
            className="mt-7 inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-[4px] border border-white/[0.16] bg-white/[0.02] px-5 text-[13.5px] font-semibold text-foreground transition-all hover:border-brand-violet/60 hover:bg-brand-violet/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-violet/50"
          >
            <span>Create Account</span>
            <ChevronRight className="size-4 text-[#df8eff]" strokeWidth={2.2} />
          </Link>
        </div>
      </div>

      <p className="mt-8 text-center text-xs text-[#7f7c85]">
        Already have an active account?{' '}
        <Link
          to="/login"
          className="font-medium text-primary underline-offset-4 transition-colors hover:text-[var(--brand-orange-hover)] hover:underline"
        >
          Go directly to Sign In
        </Link>
      </p>
    </AuthShell>
  )
}
