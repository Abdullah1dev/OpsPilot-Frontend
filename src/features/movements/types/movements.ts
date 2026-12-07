import type { InventoryMovementResponse } from '@/features/inventory/types/inventory'

export type MovementHistoryRow = {
  productId: number
  productName: string
  sku: string
  movement: InventoryMovementResponse
}

export type MovementHistoryFailureKind =
  | 'permission-denied'
  | 'product-not-found'
  | 'network-error'
  | 'server-error'
  | 'error'

export type MovementHistoryFailure = {
  productId: number
  productName: string
  sku: string
  kind: MovementHistoryFailureKind
  message: string
}

export type MovementHistoryStatus =
  | 'loading'
  | 'success'
  | 'partial'
  | 'empty-catalog'
  | 'empty'
  | 'permission-denied'
  | 'product-not-found'
  | 'network-error'
  | 'server-error'
  | 'error'
