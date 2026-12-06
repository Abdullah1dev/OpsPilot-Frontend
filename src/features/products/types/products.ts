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

export type ProductCreateRequest = {
  name: string
  sku: string
  brand: string
  category: string
  description: string | null
}

export type ProductUpdateRequest = Partial<ProductCreateRequest>
