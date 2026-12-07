import { apiClient } from '@/lib/api/axios'
import type {
  InventoryLookup,
  InventoryMovementCreateRequest,
  InventoryMovementResponse,
  InventoryResponse,
} from '@/features/inventory/types/inventory'

export async function getInventory(
  lookup: InventoryLookup,
): Promise<InventoryResponse> {
  const productName = lookup.product_name?.trim()
  const sku = lookup.sku?.trim()

  if (!productName && !sku) {
    throw new Error('Provide a product name or SKU to retrieve inventory.')
  }

  const response = await apiClient.get<InventoryResponse>('/inventory', {
    params: {
      product_name: productName || undefined,
      sku: sku || undefined,
    },
  })

  return response.data
}

export async function getInventoryMovements(
  productId: number,
): Promise<InventoryMovementResponse[]> {
  const response = await apiClient.get<InventoryMovementResponse[]>(
    `/inventory/${productId}/movements`,
  )

  return response.data
}

export async function createInventoryMovement(
  productId: number,
  data: InventoryMovementCreateRequest,
): Promise<InventoryMovementResponse> {
  const response = await apiClient.post<InventoryMovementResponse>(
    `/inventory/${productId}/movements`,
    data,
  )

  return response.data
}
