import { Link, Navigate } from 'react-router-dom'
import { AuthShell } from '@/features/auth/components/AuthShell'
import { SignupForm } from '@/features/auth/components/SignupForm'
import { useAuth } from '@/features/auth/hooks/useAuth'

export function SignupPage() {
  const { status } = useAuth()

  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <AuthShell backTo="/get-started" backLabel="All options" maxWidthClass="max-w-[460px]">
      <div className="relative overflow-hidden rounded-[6px] border border-white/[0.1] bg-[var(--app-surface)] shadow-[var(--app-card-shadow-hover)]">
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-brand-indigo via-brand-magenta to-brand-orange/60"
        />

        <div className="p-7 sm:p-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#df8eff]">
              New Account
            </p>
            <h1 className="mt-2 font-display text-[38px] font-bold uppercase leading-[0.98] tracking-[0.02em] text-foreground">
              Create Account
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#9e9aa3]">
              Register with your email address and a password to create an
              OpsPilot account.
            </p>
          </div>

          <div className="mt-7">
            <SignupForm />
          </div>

          <div className="mt-6 flex flex-col gap-2 border-t border-white/[0.08] pt-5 text-center text-xs text-[#9e9aa3]">
            <p>
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary underline-offset-4 transition-colors hover:text-[var(--brand-orange-hover)] hover:underline"
              >
                Sign in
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
