import axios from 'axios'
import { apiClient } from '@/lib/api/axios'
import type {
  InventoryResponse,
  ProductResponse,
} from '@/features/dashboard/types/dashboard'

export async function getProducts(): Promise<ProductResponse[]> {
  const response = await apiClient.get<ProductResponse[]>('/products')
  return response.data
}

export async function getInventoryBySku(
  sku: string,
): Promise<InventoryResponse> {
  const response = await apiClient.get<InventoryResponse>('/inventory', {
    params: { sku },
  })
  return response.data
}

export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}
