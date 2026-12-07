export type InventoryResponse = {
  product_id: number
  product_name: string
  sku: string
  quantity_on_hand: number
  quantity_reserved: number
  quantity_available: number
}

export type InventoryMovementType = 'RECEIPT' | 'ISSUE' | 'ADJUSTMENT'

export type InventoryMovementResponse = {
  id: number
  inventory_id: number
  movement_type: InventoryMovementType
  quantity: number
  performed_by: number
  notes: string | null
  created_at: string
}

export type InventoryMovementCreateRequest = {
  movement_type: InventoryMovementType
  quantity: number
  notes?: string | null
}

export type InventoryLookup = {
  product_name?: string
  sku?: string
}
