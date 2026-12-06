import { Navigate, useLocation } from 'react-router-dom'
import { Boxes } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
    <main className="flex min-h-screen items-center justify-center bg-[var(--app-content-bg)] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_8px_20px_color-mix(in_oklch,var(--primary)_24%,transparent)]">
            <Boxes className="size-5" strokeWidth={2.2} />
          </span>
          <div>
            <p className="font-heading text-lg font-semibold leading-none">OpsPilot</p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Operations
            </p>
          </div>
        </div>

        <Card className="shadow-[var(--app-card-shadow)]">
          <CardHeader>
            <CardTitle className="text-xl">Sign in</CardTitle>
            <p className="text-sm text-muted-foreground">
              Access your operations workspace
            </p>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
