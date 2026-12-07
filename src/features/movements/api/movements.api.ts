import { apiClient } from '@/lib/api/axios'
import type { InventoryMovementResponse } from '@/features/inventory/types/inventory'

export async function getProductMovementHistory(
  productId: number,
  signal?: AbortSignal,
): Promise<InventoryMovementResponse[]> {
  const response = await apiClient.get<InventoryMovementResponse[]>(
    `/inventory/${productId}/movements`,
    { signal },
  )

  return response.data
}
