import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { getProducts } from '@/features/products/api/products.api'
import type { ProductResponse } from '@/features/products/types/products'
import { getInventory } from '@/features/inventory/api/inventory.api'
import type { InventoryResponse } from '@/features/inventory/types/inventory'
import { normalizeApiError } from '@/lib/api/errors'

export type InventoryRowStatus =
  | 'available'
  | 'not-found'
  | 'permission-denied'
  | 'network-error'
  | 'error'

export type InventoryOverviewRow = {
  product: ProductResponse
  inventory: InventoryResponse | null
  status: InventoryRowStatus
  errorMessage: string | null
}

export type InventoryOverviewStatus =
  | 'loading'
  | 'success'
  | 'empty'
  | 'permission-denied'
  | 'network-error'
  | 'error'

type InventoryOverviewState = {
  status: InventoryOverviewStatus
  products: ProductResponse[]
  rows: InventoryOverviewRow[]
  errorMessage: string | null
}

const INITIAL_STATE: InventoryOverviewState = {
  status: 'loading',
  products: [],
  rows: [],
  errorMessage: null,
}

const INVENTORY_REQUEST_CONCURRENCY = 4

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  mapper: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let nextIndex = 0

  async function worker() {
    while (nextIndex < items.length) {
      const index = nextIndex
      nextIndex += 1
      results[index] = await mapper(items[index])
    }
  }

  await Promise.all(
    Array.from(
      { length: Math.min(limit, items.length) },
      () => worker(),
    ),
  )

  return results
}

function getCatalogError(error: unknown): Pick<
  InventoryOverviewState,
  'status' | 'errorMessage'
> {
  const apiError = normalizeApiError(error)

  if (apiError.status === 403) {
    return {
      status: 'permission-denied',
      errorMessage: apiError.message,
    }
  }

  if (axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
    return {
      status: 'network-error',
      errorMessage: apiError.message,
    }
  }

  return {
    status: 'error',
    errorMessage: apiError.message,
  }
}

function getInventoryRowError(error: unknown): Pick<
  InventoryOverviewRow,
  'status' | 'errorMessage'
> {
  const apiError = normalizeApiError(error)

  if (apiError.status === 403) {
    return {
      status: 'permission-denied',
      errorMessage: apiError.message,
    }
  }

  if (apiError.status === 404) {
    return {
      status: 'not-found',
      errorMessage: 'No inventory record is available for this product.',
    }
  }

  if (axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
    return {
      status: 'network-error',
      errorMessage: apiError.message,
    }
  }

  return {
    status: 'error',
    errorMessage: apiError.message,
  }
}

export function useInventoryOverview() {
  const [state, setState] =
    useState<InventoryOverviewState>(INITIAL_STATE)
  const [requestKey, setRequestKey] = useState(0)
  const requestSequence = useRef(0)

  const retry = useCallback(() => {
    setState((current) => ({
      ...current,
      status: 'loading',
      errorMessage: null,
    }))
    setRequestKey((current) => current + 1)
  }, [])

  useEffect(() => {
    const sequence = ++requestSequence.current
    let cancelled = false

    async function load() {
      let products: ProductResponse[]

      try {
        products = await getProducts()
      } catch (error) {
        if (cancelled || sequence !== requestSequence.current) return
        setState({
          ...INITIAL_STATE,
          ...getCatalogError(error),
        })
        return
      }

      if (cancelled || sequence !== requestSequence.current) return

      if (products.length === 0) {
        setState({
          status: 'empty',
          products: [],
          rows: [],
          errorMessage: null,
        })
        return
      }

      const rows = await mapWithConcurrency(
        products,
        INVENTORY_REQUEST_CONCURRENCY,
        async (product): Promise<InventoryOverviewRow> => {
          try {
            const inventory = await getInventory({ sku: product.sku })
            return {
              product,
              inventory,
              status: 'available',
              errorMessage: null,
            }
          } catch (error) {
            return {
              product,
              inventory: null,
              ...getInventoryRowError(error),
            }
          }
        },
      )

      if (cancelled || sequence !== requestSequence.current) return

      setState({
        status: 'success',
        products,
        rows,
        errorMessage: null,
      })
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [requestKey])

  return { ...state, retry }
}
