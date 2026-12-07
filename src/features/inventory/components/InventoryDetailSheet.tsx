import { useEffect, useState } from 'react'
import axios from 'axios'
import { LoaderCircle, RefreshCw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getInventoryMovements } from '@/features/inventory/api/inventory.api'
import type { InventoryOverviewRow } from '@/features/inventory/hooks/useInventoryOverview'
import type { InventoryMovementResponse } from '@/features/inventory/types/inventory'
import { normalizeApiError } from '@/lib/api/errors'

type InventoryDetailSheetProps = {
  open: boolean
  row: InventoryOverviewRow | null
  onOpenChange: (open: boolean) => void
  onRecordMovement: (product: {
    id: number
    name: string
    sku: string
  }) => void
}

type MovementHistoryState = {
  status:
    | 'loading'
    | 'success'
    | 'empty'
    | 'permission-denied'
    | 'not-found'
    | 'network-error'
    | 'error'
  movements: InventoryMovementResponse[]
  errorMessage: string | null
}

const INITIAL_HISTORY: MovementHistoryState = {
  status: 'loading',
  movements: [],
  errorMessage: null,
}

function formatQuantity(value: number) {
  return value.toLocaleString()
}

function formatMovementQuantity(movement: InventoryMovementResponse) {
  if (movement.movement_type === 'ADJUSTMENT') {
    return `Set on hand to ${formatQuantity(movement.quantity)}`
  }

  const prefix = movement.movement_type === 'RECEIPT' ? '+' : '−'
  return `${prefix}${formatQuantity(movement.quantity)}`
}

export function InventoryDetailSheet({
  open,
  row,
  onOpenChange,
  onRecordMovement,
}: InventoryDetailSheetProps) {
  const [history, setHistory] =
    useState<MovementHistoryState>(INITIAL_HISTORY)
  const [requestKey, setRequestKey] = useState(0)
  const productId = row?.product.id

  useEffect(() => {
    if (!open || productId === undefined) return

    let cancelled = false

    void getInventoryMovements(productId)
      .then((movements) => {
        if (cancelled) return
        setHistory({
          status: movements.length === 0 ? 'empty' : 'success',
          movements,
          errorMessage: null,
        })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const apiError = normalizeApiError(error)
        const status =
          apiError.status === 403
            ? 'permission-denied'
            : apiError.status === 404
              ? 'not-found'
              : axios.isAxiosError(error) && error.code === 'ERR_NETWORK'
                ? 'network-error'
                : 'error'
        setHistory({
          status,
          movements: [],
          errorMessage: apiError.message,
        })
      })

    return () => {
      cancelled = true
    }
  }, [open, productId, requestKey])

  function retryHistory() {
    setHistory(INITIAL_HISTORY)
    setRequestKey((current) => current + 1)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full p-0 sm:max-w-2xl">
        <SheetHeader className="border-b">
          <SheetTitle>Inventory details</SheetTitle>
          <SheetDescription>
            {row
              ? `${row.product.name} · SKU ${row.product.sku}`
              : 'Inventory record details and movement history.'}
          </SheetDescription>
        </SheetHeader>

        {row ? (
          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
            <Card className="shadow-[var(--app-card-shadow)]">
              <CardHeader className="flex-row items-center justify-between gap-3">
                <CardTitle>Current quantities</CardTitle>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    onRecordMovement({
                      id: row.product.id,
                      name: row.product.name,
                      sku: row.product.sku,
                    })
                  }
                  disabled={row.status === 'not-found'}
                >
                  Record movement
                </Button>
              </CardHeader>
              <CardContent>
                {row.inventory ? (
                  <dl className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-lg border p-3">
                      <dt className="text-xs text-muted-foreground">
                        Quantity on hand
                      </dt>
                      <dd className="mt-1 text-lg font-semibold">
                        {formatQuantity(row.inventory.quantity_on_hand)}
                      </dd>
                    </div>
                    <div className="rounded-lg border p-3">
                      <dt className="text-xs text-muted-foreground">
                        Reserved quantity
                      </dt>
                      <dd className="mt-1 text-lg font-semibold">
                        {formatQuantity(row.inventory.quantity_reserved)}
                      </dd>
                    </div>
                    <div className="rounded-lg border p-3">
                      <dt className="text-xs text-muted-foreground">
                        Available quantity
                      </dt>
                      <dd className="mt-1 text-lg font-semibold">
                        {formatQuantity(row.inventory.quantity_available)}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <div
                    role="status"
                    className="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-sm text-muted-foreground"
                  >
                    {row.errorMessage ?? 'Current inventory is unavailable.'}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-[var(--app-card-shadow)]">
              <CardHeader className="flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle>Movement history</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Newest movements appear first.
                  </p>
                </div>
                {history.status !== 'loading' ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={retryHistory}
                  >
                    <RefreshCw className="size-4" />
                    Retry
                  </Button>
                ) : null}
              </CardHeader>
              <CardContent className="p-0">
                {history.status === 'loading' ? (
                  <div
                    className="flex min-h-32 items-center justify-center"
                    aria-label="Loading movement history"
                    aria-busy="true"
                  >
                    <LoaderCircle className="size-5 animate-spin text-primary" />
                  </div>
                ) : history.status === 'empty' ? (
                  <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                    No inventory movements have been recorded for this product.
                  </div>
                ) : history.status !== 'success' ? (
                  <div className="p-4">
                    <div
                      role="alert"
                      className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive"
                    >
                      {history.errorMessage}
                    </div>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Performed by</TableHead>
                        <TableHead>Notes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {history.movements.map((movement) => (
                        <TableRow key={movement.id}>
                          <TableCell className="text-muted-foreground">
                            {new Date(movement.created_at).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                movement.movement_type === 'ISSUE'
                                  ? 'destructive'
                                  : movement.movement_type === 'RECEIPT'
                                    ? 'secondary'
                                    : 'outline'
                              }
                            >
                              {movement.movement_type}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatMovementQuantity(movement)}
                          </TableCell>
                          <TableCell>{movement.performed_by}</TableCell>
                          <TableCell className="max-w-40 truncate text-muted-foreground">
                            {movement.notes ?? '—'}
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
      </SheetContent>
    </Sheet>
  )
}
