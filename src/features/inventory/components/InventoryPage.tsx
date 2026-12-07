import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Boxes,
  Eye,
  Package,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHeader } from '@/components/layout/PageHeader'
import {
  InventoryDetailSheet,
} from '@/features/inventory/components/InventoryDetailSheet'
import {
  InventoryMovementFormSheet,
} from '@/features/inventory/components/InventoryMovementFormSheet'
import {
  useInventoryOverview,
  type InventoryOverviewRow,
  type InventoryRowStatus,
} from '@/features/inventory/hooks/useInventoryOverview'
import type { InventoryMovementResponse } from '@/features/inventory/types/inventory'
import type { ProductResponse } from '@/features/products/types/products'

type MetricCardProps = {
  title: string
  value: string
  description: string
  icon: typeof Package
  unavailable?: boolean
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  unavailable = false,
}: MetricCardProps) {
  return (
    <Card className="shadow-[var(--app-card-shadow)]">
      <CardContent className="flex items-start justify-between gap-3 p-4 sm:p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p
            className={`mt-2 font-heading text-2xl font-semibold tracking-tight ${
              unavailable ? 'text-muted-foreground' : 'text-foreground'
            }`}
          >
            {value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  )
}

function InventorySkeleton() {
  return (
    <div aria-label="Loading inventory" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} className="shadow-[var(--app-card-shadow)]">
            <CardContent className="p-5">
              <div className="h-3 w-24 animate-pulse rounded bg-muted" />
              <div className="mt-4 h-7 w-16 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="mt-5 shadow-[var(--app-card-shadow)]">
        <CardContent className="p-0">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="h-14 border-b border-border last:border-0"
            >
              <div className="h-full animate-pulse bg-muted/30" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function getRowStatus(row: InventoryOverviewRow) {
  if (row.status === 'available') {
    return row.inventory?.quantity_available === 0
      ? { label: 'No available stock', variant: 'destructive' as const }
      : { label: 'Available', variant: 'secondary' as const }
  }

  const statuses: Record<
    Exclude<InventoryRowStatus, 'available'>,
    { label: string; variant: 'outline' }
  > = {
    'not-found': { label: 'No inventory record', variant: 'outline' },
    'permission-denied': { label: 'Permission denied', variant: 'outline' },
    'network-error': { label: 'Network error', variant: 'outline' },
    error: { label: 'Unavailable', variant: 'outline' },
  }

  return statuses[row.status]
}

function InventoryErrorState({
  title,
  message,
  onRetry,
}: {
  title: string
  message: string
  onRetry: () => void
}) {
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

export function InventoryPage() {
  const { status, products, rows, errorMessage, retry } =
    useInventoryOverview()
  const [search, setSearch] = useState('')
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null,
  )
  const [historyRevision, setHistoryRevision] = useState(0)
  const [detailOpen, setDetailOpen] = useState(false)
  const [movementProductId, setMovementProductId] = useState<number | null>(
    null,
  )
  const [movementOpen, setMovementOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return rows

    return rows.filter(({ product }) =>
      [
        product.name,
        product.sku,
        product.brand,
        product.category,
        product.description ?? '',
      ].some((value) => value.toLowerCase().includes(query)),
    )
  }, [rows, search])

  const selectedRow =
    rows.find((row) => row.product.id === selectedProductId) ?? null
  const movementProduct: ProductResponse | null =
    products.find((product) => product.id === movementProductId) ?? null
  const availableRows = rows.filter((row) => row.status === 'available')
  const allInventoryAvailable =
    rows.length > 0 && availableRows.length === rows.length
  const inventoryTotals = allInventoryAvailable
    ? {
        onHand: availableRows.reduce(
          (total, row) => total + (row.inventory?.quantity_on_hand ?? 0),
          0,
        ),
        reserved: availableRows.reduce(
          (total, row) => total + (row.inventory?.quantity_reserved ?? 0),
          0,
        ),
        available: availableRows.reduce(
          (total, row) => total + (row.inventory?.quantity_available ?? 0),
          0,
        ),
      }
    : null

  const permissionDeniedCount = rows.filter(
    (row) => row.status === 'permission-denied',
  ).length
  const missingRecordCount = rows.filter(
    (row) => row.status === 'not-found',
  ).length
  const networkErrorCount = rows.filter(
    (row) => row.status === 'network-error',
  ).length
  const otherErrorCount = rows.filter((row) => row.status === 'error').length

  function openDetails(row: InventoryOverviewRow) {
    setSelectedProductId(row.product.id)
    setDetailOpen(true)
  }

  function openMovement(productId: number) {
    setDetailOpen(false)
    setMovementProductId(productId)
    setMovementOpen(true)
  }

  function handleMovementSaved(
    product: { id: number; name: string; sku: string },
    movement: InventoryMovementResponse,
  ) {
    if (selectedProductId === product.id) {
      setHistoryRevision((current) => current + 1)
    }
    setNotice(
      `${movement.movement_type} recorded for ${product.name} (SKU ${product.sku}). Inventory is refreshing.`,
    )
    retry()
  }

  return (
    <PageContainer>
      <PageHeader
        title="Inventory"
        description="Review current stock quantities and record inventory movements."
        actions={
          status !== 'loading' ? (
            <Button variant="outline" size="sm" onClick={retry}>
              <RefreshCw className="size-4" />
              Refresh
            </Button>
          ) : undefined
        }
      />

      {notice ? (
        <div
          role="status"
          className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground"
        >
          <span>{notice}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setNotice(null)}
          >
            Dismiss
          </Button>
        </div>
      ) : null}

      {status === 'loading' ? <InventorySkeleton /> : null}

      {status === 'permission-denied' ? (
        <InventoryErrorState
          title="Product access restricted"
          message={
            errorMessage ??
            'The product catalog permission is required to load inventory.'
          }
          onRetry={retry}
        />
      ) : null}

      {status === 'network-error' || status === 'error' ? (
        <InventoryErrorState
          title={
            status === 'network-error'
              ? 'Unable to reach OpsPilot'
              : 'Unable to load inventory'
          }
          message={errorMessage ?? 'The inventory overview could not be loaded.'}
          onRetry={retry}
        />
      ) : null}

      {status === 'empty' ? (
        <Card className="shadow-[var(--app-card-shadow)]">
          <CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Boxes className="size-5" />
            </div>
            <h2 className="font-heading text-base font-semibold">
              No products to show
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Inventory is retrieved per product. Add products in Product
              Management before reviewing stock quantities.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {status === 'success' ? (
        <>
          {permissionDeniedCount > 0 ? (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
            >
              Inventory permission is denied for {permissionDeniedCount}{' '}
              {permissionDeniedCount === 1 ? 'product' : 'products'}. Totals are
              not shown as complete.
            </div>
          ) : null}
          {missingRecordCount > 0 ? (
            <div
              role="status"
              className="mb-4 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground"
            >
              No inventory record was returned for {missingRecordCount}{' '}
              {missingRecordCount === 1 ? 'product' : 'products'}. Totals are
              unavailable until all records are loaded.
            </div>
          ) : null}
          {networkErrorCount > 0 ? (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              Inventory could not be reached for {networkErrorCount}{' '}
              {networkErrorCount === 1 ? 'product' : 'products'}. Retry to load
              current quantities.
            </div>
          ) : null}
          {otherErrorCount > 0 ? (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              Inventory failed to load for {otherErrorCount}{' '}
              {otherErrorCount === 1 ? 'product' : 'products'}. Totals are not
              shown as complete.
            </div>
          ) : null}

          <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <MetricCard
              title="Catalog products"
              value={products.length.toLocaleString()}
              description="Products in the catalog"
              icon={Package}
            />
            <MetricCard
              title="Inventory records"
              value={`${availableRows.length} / ${rows.length}`}
              description="Records retrieved successfully"
              icon={Boxes}
              unavailable={!allInventoryAvailable}
            />
            <MetricCard
              title="Quantity on hand"
              value={
                inventoryTotals
                  ? inventoryTotals.onHand.toLocaleString()
                  : 'Unavailable'
              }
              description={
                inventoryTotals
                  ? 'Complete across all catalog products'
                  : 'A complete total cannot be calculated'
              }
              icon={Boxes}
              unavailable={!inventoryTotals}
            />
            <MetricCard
              title="Reserved quantity"
              value={
                inventoryTotals
                  ? inventoryTotals.reserved.toLocaleString()
                  : 'Unavailable'
              }
              description={
                inventoryTotals
                  ? 'Complete across all catalog products'
                  : 'A complete total cannot be calculated'
              }
              icon={Boxes}
              unavailable={!inventoryTotals}
            />
            <MetricCard
              title="Available quantity"
              value={
                inventoryTotals
                  ? inventoryTotals.available.toLocaleString()
                  : 'Unavailable'
              }
              description={
                inventoryTotals
                  ? 'Complete across all catalog products'
                  : 'A complete total cannot be calculated'
              }
              icon={Package}
              unavailable={!inventoryTotals}
            />
          </div>

          <Card className="shadow-[var(--app-card-shadow)]">
            <CardHeader className="border-b">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle>Product inventory</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {products.length}{' '}
                    {products.length === 1 ? 'product' : 'products'} · quantities
                    are fetched per SKU
                  </p>
                </div>
                <div className="relative w-full sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search product or SKU..."
                    className="pl-9"
                    aria-label="Search inventory by product or SKU"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredRows.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <h3 className="font-heading text-sm font-semibold">
                    No matching products
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Try a different product name, SKU, brand, or category.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>On hand</TableHead>
                      <TableHead>Reserved</TableHead>
                      <TableHead>Available</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRows.map((row) => {
                      const statusBadge = getRowStatus(row)
                      return (
                        <TableRow key={row.product.id}>
                          <TableCell className="min-w-40 font-medium">
                            <span className="block">{row.product.name}</span>
                            {row.product.brand ? (
                              <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                                {row.product.brand}
                              </span>
                            ) : null}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {row.product.sku}
                          </TableCell>
                          <TableCell>
                            {row.inventory
                              ? row.inventory.quantity_on_hand.toLocaleString()
                              : '—'}
                          </TableCell>
                          <TableCell>
                            {row.inventory
                              ? row.inventory.quantity_reserved.toLocaleString()
                              : '—'}
                          </TableCell>
                          <TableCell>
                            {row.inventory
                              ? row.inventory.quantity_available.toLocaleString()
                              : '—'}
                          </TableCell>
                          <TableCell>
                            <Badge variant={statusBadge.variant}>
                              {statusBadge.label}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex justify-end gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`View inventory for ${row.product.name}`}
                                onClick={() => openDetails(row)}
                              >
                                <Eye className="size-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Record movement for ${row.product.name}`}
                                title={
                                  row.status === 'not-found'
                                    ? 'No inventory record exists for this product.'
                                    : undefined
                                }
                                disabled={row.status === 'not-found'}
                                onClick={() => openMovement(row.product.id)}
                              >
                                <Plus className="size-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      ) : null}

      <InventoryDetailSheet
        key={`${selectedProductId ?? 'no-selected-product'}-${historyRevision}`}
        open={detailOpen}
        row={selectedRow}
        onOpenChange={setDetailOpen}
        onRecordMovement={(product) => openMovement(product.id)}
      />
      <InventoryMovementFormSheet
        key={`${movementOpen}-${movementProductId ?? 'no-selected-product'}`}
        open={movementOpen}
        product={
          movementProduct
            ? {
                id: movementProduct.id,
                name: movementProduct.name,
                sku: movementProduct.sku,
              }
            : null
        }
        onOpenChange={setMovementOpen}
        onSaved={handleMovementSaved}
      />
    </PageContainer>
  )
}
