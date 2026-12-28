import { Link, Navigate, useLocation } from 'react-router-dom'
import { AuthShell } from '@/features/auth/components/AuthShell'
import { LoginForm } from '@/features/auth/components/LoginForm'
import { useAuth } from '@/features/auth/hooks/useAuth'

export function LoginPage() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'authenticated') {
    const redirect = new URLSearchParams(location.search).get('redirect')
    return (
      <Navigate
        to={redirect && redirect.startsWith('/') ? redirect : '/dashboard'}
        replace
      />
    )
  }

  return (
    <AuthShell backTo="/get-started" backLabel="All options" maxWidthClass="max-w-[440px]">
      <div className="relative overflow-hidden rounded-[6px] border border-white/[0.1] bg-[var(--app-surface)] shadow-[var(--app-card-shadow-hover)]">
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-brand-indigo via-brand-magenta/70 to-brand-orange"
        />

        <div className="p-7 sm:p-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
              Existing Account
            </p>
            <h1 className="mt-2 font-display text-[38px] font-bold uppercase leading-[0.98] tracking-[0.02em] text-foreground">
              Sign In
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#9e9aa3]">
              Enter your credentials to access your OpsPilot operations
              workspace.
            </p>
          </div>

          <div className="mt-7">
            <LoginForm />
          </div>

          <div className="mt-6 flex flex-col gap-2 border-t border-white/[0.08] pt-5 text-center text-xs text-[#9e9aa3]">
            <p>
              New to OpsPilot?{' '}
              <Link
                to="/signup"
                className="font-medium text-primary underline-offset-4 transition-colors hover:text-[var(--brand-orange-hover)] hover:underline"
              >
                Create an account
              </Link>
            </p>
            <p>
              <Link
                to="/"
                className="text-[#7f7c85] underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                Return to landing page
              </Link>
            </p>
          </div>
        </div>
      </div>
    </AuthShell>
  )
}
