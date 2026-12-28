import {
  ArrowLeftRight,
  Archive,
  Bot,
  Boxes,
  Package,
  PackageCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHeader } from '@/components/layout/PageHeader'
import { InlineNotice } from '@/components/shared/StateCard'
import { useDashboard } from '@/features/dashboard/hooks/useDashboard'
import { MetricCard } from '@/features/dashboard/components/MetricCard'
import { InventoryChart } from '@/features/dashboard/components/InventoryChart'
import { InventoryTable } from '@/features/dashboard/components/InventoryTable'

function DashboardSkeleton() {
  return (
    <div aria-label="Loading dashboard" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} className="shadow-[var(--app-card-shadow)]">
            <CardContent>
              <div className="h-3 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-4 h-7 w-16 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="h-96 shadow-[var(--app-card-shadow)]">
          <CardContent className="h-full">
            <div className="h-full animate-pulse rounded-lg bg-muted/60" />
          </CardContent>
        </Card>
        <Card className="h-96 shadow-[var(--app-card-shadow)]">
          <CardContent className="h-full">
            <div className="h-full animate-pulse rounded-lg bg-muted/60" />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

type ErrorStateProps = {
  title: string
  message: string
  onRetry: () => void
}

function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <Card className="shadow-[var(--app-card-shadow)]">
      <CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
        <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-5" />
        </div>
        <h2 className="font-heading text-base font-semibold">{title}</h2>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">{message}</p>
        <Button variant="outline" className="mt-5" onClick={onRetry}>
          <RefreshCw className="size-4" />
          Retry
        </Button>
      </CardContent>
    </Card>
  )
}

type CategoryDistributionProps = {
  categories: Array<{ name: string; count: number }>
}

function CategoryDistribution({ categories }: CategoryDistributionProps) {
  const maximum = categories.reduce(
    (currentMax, category) => Math.max(currentMax, category.count),
    0,
  )

  return (
    <Card className="shadow-[var(--app-card-shadow)]">
      <CardHeader>
        <CardTitle>Product categories</CardTitle>
      </CardHeader>
      <CardContent>
        {categories.length === 0 ? (
          <div className="flex h-52 items-center justify-center rounded-[4px] border border-dashed text-sm text-muted-foreground">
            No category data available.
          </div>
        ) : (
          <div className="space-y-4">
            {categories.map((category) => (
              <div key={category.name}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                  <span className="truncate font-medium text-foreground">
                    {category.name}
                  </span>
                  <span className="tabular-nums text-muted-foreground">
                    {category.count}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-violet to-brand-orange"
                    style={{
                      width: `${maximum > 0 ? (category.count / maximum) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function LowestAvailableStock({
  rows,
}: {
  rows: ReturnType<typeof useDashboard>['data']['rows']
}) {
  const lowestRows = rows
    .filter((row) => row.status === 'available' && row.inventory)
    .sort(
      (left, right) =>
        (left.inventory?.quantity_available ?? 0) -
        (right.inventory?.quantity_available ?? 0),
    )
    .slice(0, 5)

  return (
    <Card className="min-w-0 shadow-[var(--app-card-shadow)]">
      <CardHeader>
        <CardTitle>Lowest available stock</CardTitle>
      </CardHeader>
      <CardContent>
        {lowestRows.length === 0 ? (
          <div className="flex h-52 items-center justify-center rounded-[4px] border border-dashed text-sm text-muted-foreground">
            No available inventory quantities.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {lowestRows.map((row) => {
              const available = row.inventory?.quantity_available ?? 0
              return (
                <div
                  key={row.product.id}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {row.product.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {row.product.sku}
                    </p>
                  </div>
                  <Badge variant={available === 0 ? 'destructive' : 'secondary'}>
                    {available.toLocaleString()} available
                  </Badge>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

const shortcuts = [
  {
    label: 'Products',
    description: 'Catalog',
    to: '/products',
    icon: Package,
  },
  {
    label: 'Inventory',
    description: 'Stock overview',
    to: '/inventory',
    icon: Boxes,
  },
  {
    label: 'Movements',
    description: 'Stock history',
    to: '/movements',
    icon: ArrowLeftRight,
  },
  {
    label: 'AI Assistant',
    description: 'Operations help',
    to: '/ai-assistant',
    icon: Bot,
  },
]

export function DashboardPage() {
  const { data, retry } = useDashboard()
  const hasCatalogData = data.products.length > 0
  const inventoryUnavailable =
    data.permissionDeniedCount === data.rows.length &&
    data.rows.length > 0

  const categoryCounts = data.products.reduce<
    Array<{ name: string; count: number }>
  >((categories, product) => {
    const name = product.category.trim() || 'Uncategorized'
    const existing = categories.find((category) => category.name === name)
    if (existing) {
      existing.count += 1
    } else {
      categories.push({ name, count: 1 })
    }
    return categories
  }, [])

  categoryCounts.sort(
    (left, right) =>
      right.count - left.count ||
      left.name.localeCompare(right.name),
  )

  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        description="Operational inventory overview"
        actions={
          data.status !== 'loading' ? (
            <Button variant="outline" size="sm" onClick={retry}>
              <RefreshCw className="size-4" />
              Refresh
            </Button>
          ) : undefined
        }
      />

      {data.status === 'loading' ? <DashboardSkeleton /> : null}

      {data.status === 'empty' ? (
        <Card className="shadow-[var(--app-card-shadow)]">
          <CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Package className="size-5" />
            </div>
            <h2 className="font-heading text-base font-semibold">
              No products available
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              The product catalog is empty. There is no inventory data to display.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {data.status === 'permission-denied' && data.products.length === 0 ? (
        <ErrorState
          title="Dashboard access restricted"
          message="You do not have permission to view products or inventory data."
          onRetry={retry}
        />
      ) : null}

      {data.status === 'network-error' && data.products.length === 0 ? (
        <ErrorState
          title="Unable to load dashboard"
          message="The product catalog or inventory service could not be reached."
          onRetry={retry}
        />
      ) : null}

      {data.status === 'product-error' ? (
        <ErrorState
          title="Unable to load products"
          message="The product catalog request failed unexpectedly."
          onRetry={retry}
        />
      ) : null}

      {hasCatalogData &&
      data.status !== 'loading' &&
      data.status !== 'empty' &&
      data.status !== 'product-error' ? (
        <>
          {data.permissionDeniedCount > 0 ? (
            <InlineNotice
              tone="warning"
              role="alert"
              title="Partial inventory access"
              className="mb-5"
            >
              Inventory is restricted for {data.permissionDeniedCount}{' '}
              {data.permissionDeniedCount === 1 ? 'product' : 'products'}.
              {' '}Inventory totals and chart values are partial or unavailable.
            </InlineNotice>
          ) : null}

          {data.networkErrorCount > 0 ? (
            <InlineNotice
              tone="destructive"
              role="alert"
              title="Partial inventory data"
              className="mb-5"
            >
              Inventory could not be loaded for {data.networkErrorCount}{' '}
              {data.networkErrorCount === 1 ? 'product' : 'products'}.
              {' '}Inventory totals and chart values are partial or unavailable.
            </InlineNotice>
          ) : null}

          {data.unavailableInventoryCount > 0
            && data.permissionDeniedCount === 0
            && data.networkErrorCount === 0 ? (
            <InlineNotice
              tone="warning"
              role="status"
              title="Partial inventory data"
              className="mb-5"
            >
              Inventory is unavailable for {data.unavailableInventoryCount}{' '}
              {data.unavailableInventoryCount === 1 ? 'product' : 'products'}.
              Inventory totals are partial.
            </InlineNotice>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              title="Total Products"
              value={data.products.length}
              icon={Package}
              state="complete"
            />
            <MetricCard
              title="On Hand"
              value={data.totalQuantityOnHand}
              icon={Boxes}
              state={
                inventoryUnavailable || data.totalQuantityOnHand === null
                  ? 'unavailable'
                  : data.isPartial
                    ? 'partial'
                    : 'complete'
              }
            />
            <MetricCard
              title="Reserved"
              value={data.totalQuantityReserved}
              icon={Archive}
              state={
                inventoryUnavailable || data.totalQuantityReserved === null
                  ? 'unavailable'
                  : data.isPartial
                    ? 'partial'
                    : 'complete'
              }
            />
            <MetricCard
              title="Available"
              value={data.totalQuantityAvailable}
              icon={PackageCheck}
              state={
                inventoryUnavailable || data.totalQuantityAvailable === null
                  ? 'unavailable'
                  : data.isPartial
                    ? 'partial'
                    : 'complete'
              }
            />
          </div>

          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
            <InventoryChart rows={data.rows} />
            <CategoryDistribution categories={categoryCounts} />
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
            <LowestAvailableStock rows={data.rows} />
            <Card className="shadow-[var(--app-card-shadow)]">
              <CardHeader>
                <CardTitle>Quick shortcuts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  {shortcuts.map((shortcut) => {
                    const Icon = shortcut.icon
                    return (
                      <Link
                        key={shortcut.to}
                        to={shortcut.to}
                        className="group flex items-center gap-3 rounded-[4px] border border-border bg-white/[0.02] px-3 py-3 transition-colors hover:border-primary/35 hover:bg-primary/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-white/[0.08] bg-white/[0.03] text-muted-foreground transition-colors group-hover:border-primary/25 group-hover:text-primary">
                          <Icon className="size-[17px]" strokeWidth={1.8} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-foreground">
                            {shortcut.label}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {shortcut.description}
                          </span>
                        </span>
                      </Link>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-5">
            <InventoryTable rows={data.rows} />
          </div>
        </>
      ) : null}
    </PageContainer>
  )
}
