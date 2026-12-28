import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type MetricCardTone =
  | 'primary'
  | 'violet'
  | 'success'
  | 'warning'
  | 'destructive'
  | 'neutral'

export type MetricCardState = 'complete' | 'partial' | 'unavailable'

type MetricCardProps = {
  title: string
  value: number | string | null
  icon?: LucideIcon
  tone?: MetricCardTone
  description?: string
  suffix?: string
  state?: MetricCardState
  className?: string
}

const iconToneClasses: Record<MetricCardTone, string> = {
  primary: 'border-primary/25 bg-primary/12 text-primary',
  violet: 'border-brand-violet/30 bg-brand-violet/15 text-brand-magenta',
  success: 'border-success/25 bg-success-muted text-success',
  warning: 'border-warning/25 bg-warning-muted text-warning',
  destructive: 'border-destructive/25 bg-destructive-muted text-destructive',
  neutral: 'border-border bg-white/[0.04] text-muted-foreground',
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  tone = 'violet',
  description,
  suffix,
  state = 'complete',
  className,
}: MetricCardProps) {
  const formattedValue =
    value === null
      ? '—'
      : typeof value === 'number'
        ? value.toLocaleString()
        : value

  const stateBadge =
    state === 'partial'
      ? {
          label: 'Partial',
          className: 'border-warning/25 bg-warning-muted text-warning',
        }
      : state === 'unavailable'
        ? {
            label: 'Unavailable',
            className: 'border-border bg-white/[0.04] text-muted-foreground',
          }
        : null

  return (
    <div
      className={cn(
        'relative flex flex-col justify-between overflow-hidden rounded-[8px] border border-border bg-card p-5 shadow-[var(--app-card-shadow)] transition-all hover:border-white/15 hover:shadow-[var(--app-card-shadow-hover)]',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {title}
          </p>
          <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
            <p
              className={cn(
                'font-display text-[34px] font-semibold leading-none tracking-[0.01em] tabular-nums',
                state === 'unavailable' || value === null
                  ? 'text-muted-foreground'
                  : 'text-foreground',
              )}
            >
              {formattedValue}
              {value !== null && suffix ? (
                <span className="ml-1 font-sans text-sm font-medium text-muted-foreground">
                  {suffix}
                </span>
              ) : null}
            </p>
            {stateBadge ? (
              <span
                className={cn(
                  'inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em]',
                  stateBadge.className,
                )}
              >
                {stateBadge.label}
              </span>
            ) : null}
          </div>
        </div>

        {Icon ? (
          <div
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-[4px] border',
              iconToneClasses[tone],
            )}
            aria-hidden="true"
          >
            <Icon className="size-[17px]" strokeWidth={1.85} />
          </div>
        ) : null}
      </div>

      {description ? (
        <p className="mt-3 text-xs text-muted-foreground">{description}</p>
      ) : null}
    </div>
  )
}

