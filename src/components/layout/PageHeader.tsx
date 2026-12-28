import type { ReactNode } from 'react'

type PageHeaderProps = {
  title: string
  description?: string
  count?: number
  breadcrumb?: string
  badge?: ReactNode
  actions?: ReactNode
}

export function PageHeader({
  title,
  description,
  count,
  breadcrumb,
  badge,
  actions,
}: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {breadcrumb ? (
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            {breadcrumb}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-[32px] font-bold uppercase leading-none tracking-[0.02em] text-foreground sm:text-[36px]">
            {title}
          </h1>
          {typeof count === 'number' ? (
            <span className="inline-flex h-6 items-center rounded-[4px] border border-white/[0.1] bg-white/[0.04] px-2 text-xs font-medium text-[#b8b4bd] tabular-nums">
              {count.toLocaleString()}
            </span>
          ) : null}
          {badge}
        </div>
        {description ? (
          <p className="mt-1.5 text-sm text-[#9c99a0]">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </header>
  )
}
