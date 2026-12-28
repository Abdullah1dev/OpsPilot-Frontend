import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export type OpsStatusKind =
  | 'in-stock'
  | 'out-of-stock'
  | 'receipt'
  | 'issue'
  | 'adjustment'
  | 'unavailable'
  | 'not-found'
  | 'permission-denied'
  | 'network-error'
  | 'error'

type StatusConfig = {
  label: string
  variant: 'success' | 'destructive' | 'warning' | 'info' | 'neutral' | 'outline'
  dotClass: string
}

const statusConfigMap: Record<OpsStatusKind, StatusConfig> = {
  'in-stock': {
    label: 'In stock',
    variant: 'success',
    dotClass: 'bg-success',
  },
  'out-of-stock': {
    label: 'Out of stock',
    variant: 'destructive',
    dotClass: 'bg-destructive',
  },
  receipt: {
    label: 'RECEIPT',
    variant: 'success',
    dotClass: 'bg-success',
  },
  issue: {
    label: 'ISSUE',
    variant: 'destructive',
    dotClass: 'bg-destructive',
  },
  adjustment: {
    label: 'ADJUSTMENT',
    variant: 'warning',
    dotClass: 'bg-warning',
  },
  unavailable: {
    label: 'Unavailable',
    variant: 'neutral',
    dotClass: 'bg-muted-foreground',
  },
  'not-found': {
    label: 'No record',
    variant: 'neutral',
    dotClass: 'bg-muted-foreground',
  },
  'permission-denied': {
    label: 'Restricted',
    variant: 'warning',
    dotClass: 'bg-warning',
  },
  'network-error': {
    label: 'Network error',
    variant: 'destructive',
    dotClass: 'bg-destructive',
  },
  error: {
    label: 'Unavailable',
    variant: 'destructive',
    dotClass: 'bg-destructive',
  },
}

type StatusBadgeProps = {
  status: OpsStatusKind
  label?: string
  showDot?: boolean
  className?: string
}

export function StatusBadge({
  status,
  label,
  showDot = true,
  className,
}: StatusBadgeProps) {
  const config = statusConfigMap[status]

  return (
    <Badge variant={config.variant} className={className}>
      {showDot ? (
        <span
          className={cn('size-1.5 shrink-0 rounded-full', config.dotClass)}
          aria-hidden="true"
        />
      ) : null}
      {label ?? config.label}
    </Badge>
  )
}
