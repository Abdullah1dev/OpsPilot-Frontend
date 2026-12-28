import type { ReactNode } from 'react'
import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type DataTableToolbarProps = {
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  searchAriaLabel?: string
  filters?: ReactNode
  hasActiveFilters?: boolean
  onClearFilters?: () => void
  resultSummary?: ReactNode
  className?: string
}

export function DataTableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  searchAriaLabel = 'Search table',
  filters,
  hasActiveFilters = false,
  onClearFilters,
  resultSummary,
  className,
}: DataTableToolbarProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-b border-border px-4 py-3.5 sm:px-5',
        className,
      )}
    >
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:max-w-xs sm:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={searchPlaceholder}
              className="pl-9"
              aria-label={searchAriaLabel}
            />
          </div>

          {filters}

          {hasActiveFilters && onClearFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClearFilters}
              className="h-9 self-start text-muted-foreground hover:text-foreground sm:self-auto"
            >
              <X className="size-3.5" />
              Clear filters
            </Button>
          ) : null}
        </div>

        {resultSummary ? (
          <div className="shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
            {resultSummary}
          </div>
        ) : null}
      </div>
    </div>
  )
}
