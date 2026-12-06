import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { DashboardInventoryRow } from '@/features/dashboard/types/dashboard'

type InventoryChartProps = {
  rows: DashboardInventoryRow[]
}

export function InventoryChart({ rows }: InventoryChartProps) {
  const chartData = rows
    .filter((row) => row.status === 'available' && row.inventory)
    .slice(0, 8)
    .map((row) => ({
      name: row.product.name,
      onHand: row.inventory?.quantity_on_hand ?? 0,
      reserved: row.inventory?.quantity_reserved ?? 0,
      available: row.inventory?.quantity_available ?? 0,
    }))

  return (
    <Card className="min-w-0 shadow-[var(--app-card-shadow)]">
      <CardHeader>
        <CardTitle>Inventory comparison</CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-72 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            No available inventory data to chart.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -16, bottom: 8 }}
              >
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  height={52}
                  angle={-25}
                  textAnchor="end"
                />
                <YAxis
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
                  contentStyle={{
                    borderColor: 'var(--border)',
                    borderRadius: '0.5rem',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="onHand"
                  name="On hand"
                  fill="oklch(0.58 0.19 255)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="reserved"
                  name="Reserved"
                  fill="oklch(0.72 0.12 255)"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="available"
                  name="Available"
                  fill="oklch(0.68 0.17 145)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
