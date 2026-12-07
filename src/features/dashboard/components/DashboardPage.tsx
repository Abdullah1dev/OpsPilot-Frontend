import {
  Archive,
  Boxes,
  Package,
  PackageCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHeader } from '@/components/layout/PageHeader'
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

export function DashboardPage() {
  const { data, retry } = useDashboard()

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

      {data.status !== 'loading'
      && data.status !== 'empty'
      && data.status !== 'permission-denied'
      && data.status !== 'network-error'
      || (data.products.length > 0) ? (
        <>
          {data.permissionDeniedCount > 0 ? (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              Inventory is restricted for {data.permissionDeniedCount}{' '}
              {data.permissionDeniedCount === 1 ? 'product' : 'products'}.
              Inventory totals and chart values are partial or unavailable.
            </div>
          ) : null}

          {data.networkErrorCount > 0 ? (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              Inventory could not be loaded for {data.networkErrorCount}{' '}
              {data.networkErrorCount === 1 ? 'product' : 'products'}.
              Inventory totals and chart values are partial or unavailable.
            </div>
          ) : null}

          {data.unavailableInventoryCount > 0
            && data.permissionDeniedCount === 0
            && data.networkErrorCount === 0 ? (
            <div
              role="status"
              className="mb-5 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
            >
              Inventory is unavailable for {data.unavailableInventoryCount}{' '}
              {data.unavailableInventoryCount === 1 ? 'product' : 'products'}.
              Inventory totals are partial.
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              title="Total products"
              value={data.products.length}
              icon={Package}
              state="complete"
            />
            <MetricCard
              title="Quantity on hand"
              value={data.totalQuantityOnHand}
              icon={Boxes}
              state={
                data.permissionDeniedCount === data.rows.length
                  || data.totalQuantityOnHand === null
                  ? 'unavailable'
                  : data.isPartial
                    ? 'partial'
                    : 'complete'
              }
            />
            <MetricCard
              title="Reserved quantity"
              value={data.totalQuantityReserved}
              icon={Archive}
              state={
                data.permissionDeniedCount === data.rows.length
                  || data.totalQuantityReserved === null
                  ? 'unavailable'
                  : data.isPartial
                    ? 'partial'
                    : 'complete'
              }
            />
            <MetricCard
              title="Available quantity"
              value={data.totalQuantityAvailable}
              icon={PackageCheck}
              state={
                data.permissionDeniedCount === data.rows.length
                  || data.totalQuantityAvailable === null
                  ? 'unavailable'
                  : data.isPartial
                    ? 'partial'
                    : 'complete'
              }
            />
          </div>

          <div className="mt-5">
            <InventoryChart rows={data.rows} />
          </div>

          <div className="mt-5">
            <InventoryTable rows={data.rows} />
          </div>
        </>
      ) : null}
    </PageContainer>
  )
}
