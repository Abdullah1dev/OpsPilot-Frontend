import { apiClient } from '@/lib/api/axios'
import type {
  ProductCreateRequest,
  ProductResponse,
  ProductUpdateRequest,
} from '@/features/products/types/products'

export async function getProducts(): Promise<ProductResponse[]> {
  const response = await apiClient.get<ProductResponse[]>('/products')
  return response.data
}

export async function getProduct(id: number): Promise<ProductResponse> {
  const response = await apiClient.get<ProductResponse>(`/products/${id}`)
  return response.data
}

export async function createProduct(
  data: ProductCreateRequest,
): Promise<ProductResponse> {
  const response = await apiClient.post<ProductResponse>('/products', data)
  return response.data
}

export async function updateProduct(
  id: number,
  data: ProductUpdateRequest,
): Promise<ProductResponse> {
  const response = await apiClient.patch<ProductResponse>(
    `/products/${id}`,
    data,
  )
  return response.data
}
