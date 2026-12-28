import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeftRight,
  LoaderCircle,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useMovementHistory } from '@/features/movements/hooks/useMovementHistory'
import type {
  MovementHistoryFailure,
  MovementHistoryStatus,
} from '@/features/movements/types/movements'
import { InventoryMovementFormSheet } from '@/features/inventory/components/InventoryMovementFormSheet'
import type {
  InventoryMovementResponse,
  InventoryMovementType,
} from '@/features/inventory/types/inventory'

type MovementTypeFilter = 'all' | InventoryMovementType

function formatMovementQuantity(
  movementType: InventoryMovementType,
  quantity: number,
) {
  const formattedQuantity = quantity.toLocaleString()

  if (movementType === 'ADJUSTMENT') {
    return `Target on-hand: ${formattedQuantity}`
  }
  if (movementType === 'RECEIPT') return `+${formattedQuantity}`
  return `−${formattedQuantity}`
}

function getPageError(status: MovementHistoryStatus) {
  switch (status) {
    case 'permission-denied':
      return {
        title: 'Movement history access restricted',
        message:
          'Your account does not have permission to view movement history.',
      }
    case 'product-not-found':
      return {
        title: 'A catalog product was not found',
        message:
          'One or more product history requests referenced a product that no longer exists.',
      }
    case 'network-error':
      return {
        title: 'Unable to reach OpsPilot',
        message: 'Check the connection to the backend and try again.',
      }
    case 'server-error':
      return {
        title: 'The server could not load movement history',
        message: 'The backend returned a server error. Try again shortly.',
      }
    default:
      return {
        title: 'Unable to load movement history',
        message: 'An unexpected error occurred while loading movement history.',
      }
  }
}

function getFailureLabel(failure: MovementHistoryFailure) {
  switch (failure.kind) {
    case 'permission-denied':
      return 'Permission denied'
    case 'product-not-found':
      return 'Product not found'
    case 'network-error':
      return 'Network error'
    case 'server-error':
      return 'Server error'
    default:
      return 'Request failed'
  }
}

function MovementSummaryCard({
  title,
  value,
  detail,
}: {
  title: string
  value: number
  detail: string
}) {
  return (
    <Card size="sm" className="shadow-[var(--app-card-shadow)]">
      <CardHeader className="pb-0">
        <CardTitle className="text-sm text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="font-heading text-2xl font-semibold tabular-nums">
          {value.toLocaleString()}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
      </CardContent>
    </Card>
  )
}

export function MovementsPage() {
  const {
    status,
    movements,
    products,
    failures,
    productCount,
    errorMessage,
    refreshing,
    retry,
  } = useMovementHistory()
  const [search, setSearch] = useState('')
  const [movementType, setMovementType] =
    useState<MovementTypeFilter>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const filteredMovements = useMemo(() => {
    const query = search.trim().toLowerCase()

    return movements.filter(({ productName, sku, movement }) => {
      const matchesSearch =
        !query ||
        productName.toLowerCase().includes(query) ||
        sku.toLowerCase().includes(query)
      const matchesType =
        movementType === 'all' || movement.movement_type === movementType

      return matchesSearch && matchesType
    })
  }, [movements, movementType, search])

  const summary = useMemo(
    () => ({
      total: movements.length,
      receipts: movements.filter(
        ({ movement }) => movement.movement_type === 'RECEIPT',
      ).length,
      issues: movements.filter(
        ({ movement }) => movement.movement_type === 'ISSUE',
      ).length,
      adjustments: movements.filter(
        ({ movement }) => movement.movement_type === 'ADJUSTMENT',
      ).length,
    }),
    [movements],
  )

  const hasLoadedData = [
    'success',
    'partial',
    'empty',
    'empty-catalog',
  ].includes(status)
  const isInitialLoading = status === 'loading' && !refreshing
  const hasFilters = search.length > 0 || movementType !== 'all'

  function clearFilters() {
    setSearch('')
    setMovementType('all')
  }

  function handleMovementSaved(
    product: { id: number; name: string; sku: string },
    movement: InventoryMovementResponse,
  ) {
    setSearch('')
    setMovementType('all')
    setSuccessMessage(
      `${movement.movement_type} recorded successfully for ${product.name}.`,
    )
    retry()
  }

  return (
    <PageContainer>
      <PageHeader
        title="Movement History"
        description="Review inventory receipts, issues, and stock adjustments."
        actions={
          <>
            <Button
              type="button"
              onClick={() => {
                setSuccessMessage(null)
                setFormOpen(true)
              }}
            >
              <Plus className="size-4" />
              Record Movement
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={retry}
              disabled={isInitialLoading || refreshing}
            >
              {refreshing ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <RefreshCw className="size-4" />
              )}
              {refreshing ? 'Refreshing' : 'Refresh'}
            </Button>
          </>
        }
      />

      {successMessage ? (
        <div
          role="status"
          className="mb-4 rounded-lg border border-emerald-500/25 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
          aria-live="polite"
        >
          {successMessage}
        </div>
      ) : null}

      <InventoryMovementFormSheet
        key={formOpen ? 'movement-form-open' : 'movement-form-closed'}
        open={formOpen}
        product={null}
        products={products}
        productsLoading={status === 'loading' && products.length === 0}
        productsError={
          products.length === 0 &&
          status !== 'loading' &&
          status !== 'empty-catalog'
        }
        onOpenChange={setFormOpen}
        onSaved={handleMovementSaved}
      />

      {refreshing ? (
        <div
          role="status"
          className="mb-4 flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-muted-foreground"
          aria-live="polite"
        >
          <LoaderCircle className="size-4 animate-spin text-primary" />
          Refreshing product histories. Previously loaded results remain visible
          until the refresh completes.
        </div>
      ) : null}

      {isInitialLoading ? (
        <Card className="shadow-[var(--app-card-shadow)]">
          <CardContent className="p-0">
            {Array.from({ length: 7 }, (_, index) => (
              <div
                key={index}
                className="h-14 border-b border-border last:border-0"
              >
                <div className="h-full animate-pulse bg-muted/30" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {status === 'empty-catalog' ? (
        <Card className="shadow-[var(--app-card-shadow)]">
          <CardContent className="flex min-h-64 flex-col items-center justify-center text-center">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ArrowLeftRight className="size-5" />
            </div>
            <h2 className="font-heading text-base font-semibold">
              No products in the catalog
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Movement history is loaded for products in the catalog. There are
              currently no products to check.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {[
        'permission-denied',
        'product-not-found',
        'network-error',
        'server-error',
        'error',
      ].includes(status) ? (
        <Card className="shadow-[var(--app-card-shadow)]">
          <CardContent className="flex min-h-64 flex-col items-center justify-center text-center">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <AlertTriangle className="size-5" />
            </div>
            <h2 className="font-heading text-base font-semibold">
              {getPageError(status).title}
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {errorMessage ?? getPageError(status).message}
            </p>
            {failures.length > 0 ? (
              <FailureList failures={failures} />
            ) : null}
            <Button
              type="button"
              variant="outline"
              className="mt-5"
              onClick={retry}
              disabled={refreshing}
            >
              <RefreshCw className="size-4" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {hasLoadedData && status !== 'empty-catalog' ? (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <MovementSummaryCard
              title="Movement records"
              value={summary.total}
              detail="Loaded history records"
            />
            <MovementSummaryCard
              title="Receipts"
              value={summary.receipts}
              detail="Receipt records loaded"
            />
            <MovementSummaryCard
              title="Issues"
              value={summary.issues}
              detail="Issue records loaded"
            />
            <MovementSummaryCard
              title="Adjustments"
              value={summary.adjustments}
              detail="Adjustment records loaded"
            />
          </div>

          {status === 'partial' ? (
            <div
              role="status"
              className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3"
            >
              <p className="text-sm font-medium text-foreground">
                Partial movement history
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Loaded {summary.total.toLocaleString()} records from some of{' '}
                {productCount} products. Summary counts and visible history are
                incomplete because {failures.length} product{' '}
                {failures.length === 1 ? 'history failed' : 'histories failed'}{' '}
                to load.
              </p>
              <FailureList failures={failures} />
            </div>
          ) : null}

          <Card className="shadow-[var(--app-card-shadow)]">
            <CardHeader className="border-b">
              <CardTitle>Inventory movement records</CardTitle>
              <p className="text-sm text-muted-foreground">
                {status === 'partial'
                  ? `Showing ${movements.length.toLocaleString()} records from successfully loaded product histories.`
                  : `${movements.length.toLocaleString()} movement ${movements.length === 1 ? 'record' : 'records'} across ${productCount.toLocaleString()} products.`}
              </p>
            </CardHeader>
            <CardContent className="p-0">
              <div className="flex flex-col gap-3 border-b p-4 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search product name or SKU..."
                    className="pl-9"
                    aria-label="Search movement history by product name or SKU"
                  />
                </div>
                <select
                  value={movementType}
                  onChange={(event) =>
                    setMovementType(event.target.value as MovementTypeFilter)
                  }
                  className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
                  aria-label="Filter by movement type"
                >
                  <option value="all">All movement types</option>
                  <option value="RECEIPT">Receipts</option>
                  <option value="ISSUE">Issues</option>
                  <option value="ADJUSTMENT">Adjustments</option>
                </select>
                {hasFilters ? (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={clearFilters}
                  >
                    Clear filters
                  </Button>
                ) : null}
              </div>

              {filteredMovements.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <h3 className="font-heading text-sm font-semibold">
                    {hasFilters
                      ? 'No matching movements'
                      : status === 'partial'
                        ? 'No movements in the loaded histories'
                        : 'No movement records'}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {hasFilters
                      ? 'Try changing your search or movement type filter.'
                      : status === 'partial'
                        ? 'No records were returned for products that loaded successfully. Other product histories could not be checked.'
                        : 'No inventory movements have been recorded for the products in the catalog.'}
                  </p>
                  {hasFilters ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-4"
                      onClick={clearFilters}
                    >
                      Clear filters
                    </Button>
                  ) : null}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>Movement type</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead>Performed by</TableHead>
                      <TableHead>Date and time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMovements.map((row) => (
                      <TableRow
                        key={`${row.productId}-${row.movement.id}`}
                      >
                        <TableCell className="font-medium">
                          {row.productName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {row.sku}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              row.movement.movement_type === 'ISSUE'
                                ? 'destructive'
                                : row.movement.movement_type === 'RECEIPT'
                                  ? 'secondary'
                                  : 'outline'
                            }
                          >
                            {row.movement.movement_type}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium tabular-nums">
                          {formatMovementQuantity(
                            row.movement.movement_type,
                            row.movement.quantity,
                          )}
                        </TableCell>
                        <TableCell className="max-w-56 truncate text-muted-foreground">
                          {row.movement.notes ?? '—'}
                        </TableCell>
                        <TableCell className="tabular-nums">
                          {row.movement.performed_by}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {new Date(
                            row.movement.created_at,
                          ).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      ) : null}
    </PageContainer>
  )
}

function FailureList({ failures }: { failures: MovementHistoryFailure[] }) {
  return (
    <details className="mt-3 text-left">
      <summary className="cursor-pointer text-sm font-medium">
        View {failures.length} failed product{' '}
        {failures.length === 1 ? 'request' : 'requests'}
      </summary>
      <ul className="mt-2 max-h-48 space-y-2 overflow-y-auto rounded-md border bg-background p-3">
        {failures.map((failure) => (
          <li
            key={failure.productId}
            className="flex flex-col gap-1 text-sm sm:flex-row sm:items-start sm:justify-between sm:gap-4"
          >
            <span className="min-w-0">
              <span className="font-medium">{failure.productName}</span>
              <span className="ml-2 text-muted-foreground">
                SKU {failure.sku}
              </span>
              <span className="mt-0.5 block text-muted-foreground">
                {failure.message}
              </span>
            </span>
            <Badge variant="outline" className="shrink-0">
              {getFailureLabel(failure)}
            </Badge>
          </li>
        ))}
      </ul>
    </details>
  )
}
