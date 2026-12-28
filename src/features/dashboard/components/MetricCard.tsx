import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

type MetricCardProps = {
  title: string
  value: number | null
  icon: LucideIcon
  suffix?: string
  state?: 'complete' | 'partial' | 'unavailable'
}

export function MetricCard({
  title,
  value,
  icon: Icon,
  suffix,
  state = 'complete',
}: MetricCardProps) {
  const stateLabel =
    state === 'partial'
      ? 'Partial data'
      : state === 'unavailable'
        ? 'Unavailable'
        : null

  return (
    <Card
      size="sm"
      className={
        state === 'partial'
          ? 'border-warning/25 shadow-[var(--app-card-shadow)]'
          : 'shadow-[var(--app-card-shadow)]'
      }
    >
      <CardContent className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {title}
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground">
            {value === null ? '—' : value.toLocaleString()}
            {value !== null && suffix ? (
              <span className="ml-1 text-sm font-medium text-muted-foreground">
                {suffix}
              </span>
            ) : null}
          </p>
          {stateLabel ? (
            <p
              className={
                state === 'partial'
                  ? 'mt-1.5 text-xs font-medium text-warning'
                  : 'mt-1.5 text-xs font-medium text-muted-foreground'
              }
            >
              {stateLabel}
            </p>
          ) : null}
        </div>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-primary/20 bg-primary/10 text-primary">
          <Icon className="size-[18px]" strokeWidth={1.8} />
        </div>
      </CardContent>
    </Card>
  )
}
