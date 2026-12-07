export type ProductResponse = {
  id: number
  name: string
  sku: string
  brand: string
  category: string
  description: string | null
  created_at: string
  updated_at: string
}

export type InventoryResponse = {
  product_id: number
  product_name: string
  sku: string
  quantity_on_hand: number
  quantity_reserved: number
  quantity_available: number
}

export type InventoryRowStatus =
  | 'available'
  | 'unavailable'
  | 'permission-denied'
  | 'network-error'

export type DashboardInventoryRow = {
  product: ProductResponse
  inventory: InventoryResponse | null
  status: InventoryRowStatus
  errorMessage?: string
}

export type DashboardLoadStatus =
  | 'loading'
  | 'success'
  | 'empty'
  | 'product-error'
  | 'permission-denied'
  | 'network-error'

export type DashboardData = {
  status: DashboardLoadStatus
  products: ProductResponse[]
  rows: DashboardInventoryRow[]
  totalQuantityOnHand: number | null
  totalQuantityReserved: number | null
  totalQuantityAvailable: number | null
  isPartial: boolean
  unavailableInventoryCount: number
  networkErrorCount: number
  permissionDeniedCount: number
}
