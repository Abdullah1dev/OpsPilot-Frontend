import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronRight, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { normalizeApiError } from '@/lib/api/errors'

type FieldErrors = {
  email?: string
  password?: string
}

export function LoginForm() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const prefilledEmail =
    typeof (location.state as { email?: unknown } | null)?.email === 'string'
      ? (location.state as { email: string }).email
      : ''
  const [email, setEmail] = useState(prefilledEmail)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    const nextErrors: FieldErrors = {}
    if (!email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 1 || password.length > 128) {
      nextErrors.password = 'Password must be 128 characters or fewer.'
    }

    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      await login({
        email: email.trim(),
        password,
      })

      const redirect = new URLSearchParams(location.search).get('redirect')
      navigate(redirect && redirect.startsWith('/') ? redirect : '/dashboard', {
        replace: true,
      })
    } catch (error) {
      const apiError = normalizeApiError(error)

      if (apiError.status === 401) {
        setErrorMessage('Invalid email or password.')
      } else if (apiError.status === 403) {
        setErrorMessage(apiError.message)
      } else if (apiError.status === 422 && apiError.validationErrors) {
        const validationErrors: FieldErrors = {}
        for (const detail of apiError.validationErrors) {
          const field = detail.loc?.at(-1)
          if (field === 'email') validationErrors.email = detail.msg
          if (field === 'password') validationErrors.password = detail.msg
        }
        setFieldErrors(validationErrors)
        setErrorMessage('Please correct the highlighted fields.')
      } else {
        setErrorMessage(apiError.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      {errorMessage ? (
        <div
          role="alert"
          className="rounded-[4px] border border-destructive/25 bg-destructive-muted px-3.5 py-2.5 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      ) : null}

      <div className="space-y-2">
        <label
          htmlFor="email"
          className="text-xs font-semibold uppercase tracking-[0.06em] text-[#cbc7ce]"
        >
          Email
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          placeholder="name@company.com"
          disabled={isSubmitting}
          className="h-10"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? 'email-error' : undefined}
        />
        {fieldErrors.email ? (
          <p id="email-error" className="text-xs text-destructive">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="text-xs font-semibold uppercase tracking-[0.06em] text-[#cbc7ce]"
        >
          Password
        </label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            placeholder="Enter your password"
            disabled={isSubmitting}
            className="h-10 pr-10"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? 'password-error' : undefined}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="absolute right-1.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-[4px] text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {fieldErrors.password ? (
          <p id="password-error" className="text-xs text-destructive">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            <span>Signing in…</span>
          </>
        ) : (
          <>
            <span>Sign In</span>
            <ChevronRight className="size-4" strokeWidth={2.3} />
          </>
        )}
      </Button>
    </form>
  )
}
