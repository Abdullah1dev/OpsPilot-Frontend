import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { getProducts } from '@/features/products/api/products.api'
import { getProductMovementHistory } from '@/features/movements/api/movements.api'
import type { ProductResponse } from '@/features/products/types/products'
import { normalizeApiError } from '@/lib/api/errors'
import type {
  MovementHistoryFailure,
  MovementHistoryFailureKind,
  MovementHistoryRow,
  MovementHistoryStatus,
} from '@/features/movements/types/movements'

const MOVEMENT_REQUEST_CONCURRENCY = 4

type MovementHistoryState = {
  status: MovementHistoryStatus
  movements: MovementHistoryRow[]
  products: ProductResponse[]
  failures: MovementHistoryFailure[]
  productCount: number
  errorMessage: string | null
  refreshing: boolean
}

type ProductHistoryResult = {
  product: ProductResponse
  movements: MovementHistoryRow[]
  failure: MovementHistoryFailure | null
}

const INITIAL_STATE: MovementHistoryState = {
  status: 'loading',
  movements: [],
  products: [],
  failures: [],
  productCount: 0,
  errorMessage: null,
  refreshing: false,
}

function classifyError(error: unknown): {
  kind: MovementHistoryFailureKind
  message: string
} {
  const apiError = normalizeApiError(error)

  if (apiError.status === 403) {
    return { kind: 'permission-denied', message: apiError.message }
  }
  if (apiError.status === 404) {
    return { kind: 'product-not-found', message: apiError.message }
  }
  if (
    axios.isAxiosError(error) &&
    (error.code === 'ERR_NETWORK' || !error.response)
  ) {
    return { kind: 'network-error', message: apiError.message }
  }
  if (apiError.status !== undefined && apiError.status >= 500) {
    return { kind: 'server-error', message: apiError.message }
  }

  return { kind: 'error', message: apiError.message }
}

function getPageStatus(
  failures: MovementHistoryFailure[],
): MovementHistoryStatus {
  const kinds = new Set(failures.map((failure) => failure.kind))

  if (kinds.size !== 1) return 'error'

  switch (failures[0]?.kind) {
    case 'permission-denied':
      return 'permission-denied'
    case 'product-not-found':
      return 'product-not-found'
    case 'network-error':
      return 'network-error'
    case 'server-error':
      return 'server-error'
    default:
      return 'error'
  }
}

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
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  )

  return results
}

function compareMovementsNewestFirst(
  left: MovementHistoryRow,
  right: MovementHistoryRow,
) {
  const timestampDifference =
    Date.parse(right.movement.created_at) - Date.parse(left.movement.created_at)

  if (Number.isFinite(timestampDifference) && timestampDifference !== 0) {
    return timestampDifference
  }

  return right.movement.id - left.movement.id
}

export function useMovementHistory() {
  const [state, setState] = useState<MovementHistoryState>(INITIAL_STATE)
  const [requestKey, setRequestKey] = useState(0)
  const generation = useRef(0)

  const retry = useCallback(() => {
    generation.current += 1
    setState((current) => ({
      ...current,
      refreshing: current.status !== 'loading',
    }))
    setRequestKey((current) => current + 1)
  }, [])

  useEffect(() => {
    const requestGeneration = generation.current
    const controller = new AbortController()
    let cancelled = false

    function isCurrentRequest() {
      return !cancelled && requestGeneration === generation.current
    }

    async function load() {
      let products: ProductResponse[]

      try {
        products = await getProducts()
      } catch (error) {
        if (!isCurrentRequest()) return
        const failure = classifyError(error)
        setState({
          ...INITIAL_STATE,
          status: failure.kind,
          errorMessage: failure.message,
        })
        return
      }

      if (!isCurrentRequest()) return

      if (products.length === 0) {
        setState({
          ...INITIAL_STATE,
          status: 'empty-catalog',
        })
        return
      }

      const results = await mapWithConcurrency(
        products,
        MOVEMENT_REQUEST_CONCURRENCY,
        async (product): Promise<ProductHistoryResult> => {
          try {
            const movements = await getProductMovementHistory(
              product.id,
              controller.signal,
            )
            return {
              product,
              movements: movements.map((movement) => ({
                productId: product.id,
                productName: product.name,
                sku: product.sku,
                movement,
              })),
              failure: null,
            }
          } catch (error) {
            if (controller.signal.aborted) {
              return { product, movements: [], failure: null }
            }

            const failure = classifyError(error)
            return {
              product,
              movements: [],
              failure: {
                productId: product.id,
                productName: product.name,
                sku: product.sku,
                ...failure,
              },
            }
          }
        },
      )

      if (!isCurrentRequest()) return

      const movements = results
        .flatMap((result) => result.movements)
        .sort(compareMovementsNewestFirst)
      const failures = results.flatMap((result) =>
        result.failure ? [result.failure] : [],
      )
      const successfulProducts = results.length - failures.length

      if (failures.length > 0 && successfulProducts === 0) {
        setState({
          status: getPageStatus(failures),
          movements: [],
          products,
          failures,
          productCount: products.length,
          errorMessage: null,
          refreshing: false,
        })
        return
      }

      setState({
        status:
          failures.length > 0
            ? 'partial'
            : movements.length > 0
              ? 'success'
              : 'empty',
        movements,
        products,
        failures,
        productCount: products.length,
        errorMessage: null,
        refreshing: false,
      })
    }

    void load()

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [requestKey])

  return { ...state, retry }
}
