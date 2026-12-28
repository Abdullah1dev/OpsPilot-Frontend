import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { DashboardInventoryRow } from '@/features/dashboard/types/dashboard'

type InventoryTableProps = {
  rows: DashboardInventoryRow[]
}

export function InventoryTable({ rows }: InventoryTableProps) {
  return (
    <Card className="min-w-0 shadow-[var(--app-card-shadow)]">
      <CardHeader>
        <CardTitle>Inventory by product</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        {rows.length === 0 ? (
          <div className="rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
            No products are available.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>On hand</TableHead>
                <TableHead>Reserved</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.product.id}>
                  <TableCell className="font-medium">{row.product.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {row.product.sku}
                  </TableCell>
                  <TableCell>{row.product.brand}</TableCell>
                  <TableCell>{row.product.category}</TableCell>
                  <TableCell>
                    {row.inventory?.quantity_on_hand.toLocaleString() ?? '—'}
                  </TableCell>
                  <TableCell>
                    {row.inventory?.quantity_reserved.toLocaleString() ?? '—'}
                  </TableCell>
                  <TableCell>
                    {row.inventory?.quantity_available.toLocaleString() ?? '—'}
                  </TableCell>
                  <TableCell>
                    {row.status === 'available' ? (
                      row.inventory?.quantity_available === 0 ? (
                        <Badge variant="destructive">Out of stock</Badge>
                      ) : (
                        <Badge variant="secondary">In stock</Badge>
                      )
                    ) : row.status === 'permission-denied' ? (
                      <Badge variant="outline">Permission denied</Badge>
                    ) : row.status === 'network-error' ? (
                      <Badge variant="outline">Network error</Badge>
                    ) : (
                      <Badge variant="outline">Unavailable</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
