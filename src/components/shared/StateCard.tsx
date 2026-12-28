import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { AlertTriangle, CheckCircle2, Info, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type EmptyStateCardProps = {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
  className?: string
}

export function EmptyStateCard({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateCardProps) {
  return (
    <Card className={className}>
      <CardContent className="flex min-h-72 flex-col items-center justify-center py-10 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-[4px] border border-brand-violet/30 bg-brand-violet/15 text-brand-magenta">
          <Icon className="size-5" strokeWidth={1.85} />
        </div>
        <h2 className="font-display text-xl font-semibold uppercase tracking-[0.03em] text-foreground">
          {title}
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          {description}
        </p>
        {action ? <div className="mt-5">{action}</div> : null}
      </CardContent>
    </Card>
  )
}

type ErrorStateCardProps = {
  title: string
  message: string
  onRetry?: () => void
  retryDisabled?: boolean
  details?: ReactNode
  className?: string
}

export function ErrorStateCard({
  title,
  message,
  onRetry,
  retryDisabled = false,
  details,
  className,
}: ErrorStateCardProps) {
  return (
    <Card className={className}>
      <CardContent className="flex min-h-72 flex-col items-center justify-center py-10 text-center">
        <div className="mb-4 flex size-12 items-center justify-center rounded-[4px] border border-destructive/25 bg-destructive-muted text-destructive">
          <AlertTriangle className="size-5" strokeWidth={1.85} />
        </div>
        <h2 className="font-display text-xl font-semibold uppercase tracking-[0.03em] text-foreground">
          {title}
        </h2>
        <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
          {message}
        </p>
        {details ? <div className="mt-4 w-full max-w-lg">{details}</div> : null}
        {onRetry ? (
          <Button
            type="button"
            variant="outline"
            className="mt-5"
            onClick={onRetry}
            disabled={retryDisabled}
          >
            <RefreshCw className="size-4" />
            Retry
          </Button>
        ) : null}
      </CardContent>
    </Card>
  )
}

export type InlineNoticeTone = 'info' | 'success' | 'warning' | 'destructive'

type InlineNoticeProps = {
  tone?: InlineNoticeTone
  role?: 'status' | 'alert' | 'note'
  title?: string
  children: ReactNode
  action?: ReactNode
  className?: string
}

const noticeToneClasses: Record<InlineNoticeTone, string> = {
  info: 'border-info/25 bg-info-muted text-foreground',
  success: 'border-success/25 bg-success-muted text-foreground',
  warning: 'border-warning/30 bg-warning-muted text-foreground',
  destructive: 'border-destructive/25 bg-destructive-muted text-destructive',
}

const noticeIconMap: Record<InlineNoticeTone, LucideIcon> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  destructive: AlertTriangle,
}

const noticeIconColor: Record<InlineNoticeTone, string> = {
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  destructive: 'text-destructive',
}

export function InlineNotice({
  tone = 'info',
  role = 'status',
  title,
  children,
  action,
  className,
}: InlineNoticeProps) {
  const Icon = noticeIconMap[tone]

  return (
    <div
      role={role}
      className={cn(
        'flex items-start justify-between gap-3 rounded-[4px] border px-4 py-3 text-sm',
        noticeToneClasses[tone],
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <Icon
          className={cn('mt-0.5 size-4 shrink-0', noticeIconColor[tone])}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          {title ? <p className="font-semibold text-foreground">{title}</p> : null}
          <div className={cn(title && 'mt-0.5 text-muted-foreground')}>
            {children}
          </div>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}
