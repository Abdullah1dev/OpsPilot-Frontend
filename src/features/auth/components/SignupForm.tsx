import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  LoaderCircle,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { register as registerRequest } from '@/features/auth/api/auth.api'
import type { UserResponse } from '@/features/auth/types/auth'
import { normalizeApiError } from '@/lib/api/errors'

type FieldErrors = {
  email?: string
  password?: string
  confirmPassword?: string
}

export function SignupForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [createdUser, setCreatedUser] = useState<UserResponse | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    const trimmedEmail = email.trim()
    const nextErrors: FieldErrors = {}

    if (!trimmedEmail) {
      nextErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.'
    } else if (password.length > 128) {
      nextErrors.password = 'Password must be 128 characters or fewer.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.'
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      const user = await registerRequest({
        email: trimmedEmail,
        password,
      })
      setCreatedUser(user)
      setPassword('')
      setConfirmPassword('')
    } catch (error) {
      const apiError = normalizeApiError(error)

      if (apiError.status === 409) {
        setFieldErrors({ email: apiError.message })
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

  if (createdUser) {
    return (
      <div className="space-y-6" role="status" aria-live="polite">
        <div className="flex items-start gap-3 rounded-[4px] border border-success/30 bg-success-muted px-4 py-3.5">
          <CheckCircle2
            className="mt-0.5 size-5 shrink-0 text-success"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">
              Account created successfully
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#c9d4ce]">
              Registration does not start a session automatically. Sign in with
              your new email and password to access the workspace.
            </p>
          </div>
        </div>

        <dl className="divide-y divide-white/[0.08] rounded-[4px] border border-white/[0.09] bg-[var(--app-void)]/60">
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <dt className="text-xs font-medium uppercase tracking-[0.06em] text-muted-foreground">
              Email
            </dt>
            <dd className="truncate font-medium text-foreground">
              {createdUser.email}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <dt className="text-xs font-medium uppercase tracking-[0.06em] text-muted-foreground">
              Assigned Role
            </dt>
            <dd>
              <Badge variant="info">{createdUser.role}</Badge>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <dt className="text-xs font-medium uppercase tracking-[0.06em] text-muted-foreground">
              Status
            </dt>
            <dd>
              <Badge variant={createdUser.is_active ? 'success' : 'neutral'}>
                {createdUser.is_active ? 'Active' : 'Inactive'}
              </Badge>
            </dd>
          </div>
        </dl>

        <Link
          to="/login"
          state={{ email: createdUser.email }}
          className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-[4px] bg-primary px-5 text-[13.5px] font-semibold text-primary-foreground shadow-[var(--app-primary-shadow)] transition-colors hover:bg-[var(--brand-orange-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <span>Continue to Sign In</span>
          <ChevronRight className="size-4" strokeWidth={2.3} />
        </Link>
      </div>
    )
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
          htmlFor="signup-email"
          className="text-xs font-semibold uppercase tracking-[0.06em] text-[#cbc7ce]"
        >
          Email
        </label>
        <Input
          id="signup-email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (fieldErrors.email) {
              setFieldErrors((current) => ({ ...current, email: undefined }))
            }
          }}
          autoComplete="email"
          placeholder="name@company.com"
          disabled={isSubmitting}
          className="h-10"
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
        />
        {fieldErrors.email ? (
          <p id="signup-email-error" className="text-xs text-destructive">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="signup-password"
          className="text-xs font-semibold uppercase tracking-[0.06em] text-[#cbc7ce]"
        >
          Password
        </label>
        <div className="relative">
          <Input
            id="signup-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              if (fieldErrors.password) {
                setFieldErrors((current) => ({
                  ...current,
                  password: undefined,
                }))
              }
            }}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            disabled={isSubmitting}
            className="h-10 pr-10"
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password
                ? 'signup-password-error'
                : 'signup-password-hint'
            }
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
          <p id="signup-password-error" className="text-xs text-destructive">
            {fieldErrors.password}
          </p>
        ) : (
          <p id="signup-password-hint" className="text-xs text-[#7f7c85]">
            Must be between 8 and 128 characters.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="signup-confirm-password"
          className="text-xs font-semibold uppercase tracking-[0.06em] text-[#cbc7ce]"
        >
          Confirm Password
        </label>
        <div className="relative">
          <Input
            id="signup-confirm-password"
            name="confirmPassword"
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value)
              if (fieldErrors.confirmPassword) {
                setFieldErrors((current) => ({
                  ...current,
                  confirmPassword: undefined,
                }))
              }
            }}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            disabled={isSubmitting}
            className="h-10 pr-10"
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={
              fieldErrors.confirmPassword
                ? 'signup-confirm-password-error'
                : undefined
            }
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((current) => !current)}
            className="absolute right-1.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-[4px] text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-foreground"
            aria-label={
              showConfirmPassword
                ? 'Hide confirm password'
                : 'Show confirm password'
            }
          >
            {showConfirmPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {fieldErrors.confirmPassword ? (
          <p
            id="signup-confirm-password-error"
            className="text-xs text-destructive"
          >
            {fieldErrors.confirmPassword}
          </p>
        ) : null}
      </div>

      <p className="rounded-[4px] border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-xs leading-relaxed text-[#9e9aa3]">
        New public accounts are assigned the default <strong className="text-foreground">SALES</strong> role
        by OpsPilot. Privileged roles cannot be self-selected.
      </p>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            <span>Creating account…</span>
          </>
        ) : (
          <>
            <span>Create Account</span>
            <ChevronRight className="size-4" strokeWidth={2.3} />
          </>
        )}
      </Button>
    </form>
  )
}
