import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import {
  getErrorStatus,
  getInventoryBySku,
  getProducts,
} from '@/features/dashboard/api/dashboard.api'
import type {
  DashboardData,
  DashboardInventoryRow,
  InventoryRowStatus,
  ProductResponse,
} from '@/features/dashboard/types/dashboard'

const INITIAL_DATA: DashboardData = {
  status: 'loading',
  products: [],
  rows: [],
  totalQuantityOnHand: null,
  totalQuantityReserved: null,
  totalQuantityAvailable: null,
  isPartial: false,
  unavailableInventoryCount: 0,
  networkErrorCount: 0,
  permissionDeniedCount: 0,
}

const INVENTORY_CONCURRENT_LIMIT = 4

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

export function useDashboard() {
  const [data, setData] = useState<DashboardData>(INITIAL_DATA)
  const [requestKey, setRequestKey] = useState(0)
  const requestSequence = useRef(0)

  const retry = useCallback(() => {
    setData({
      ...INITIAL_DATA,
      status: 'loading',
    })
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
        if (cancelled) return

        const status = getErrorStatus(error)
        setData({
          ...INITIAL_DATA,
          status:
            status === 403
              ? 'permission-denied'
              : axios.isAxiosError(error) && error.code === 'ERR_NETWORK'
                ? 'network-error'
                : 'product-error',
        })
        return
      }

      if (cancelled) return

      if (products.length === 0) {
        setData({
          ...INITIAL_DATA,
          status: 'empty',
          products: [],
          rows: [],
        })
        return
      }

      const rows = await mapWithConcurrency(
        products,
        INVENTORY_CONCURRENT_LIMIT,
        async (product): Promise<DashboardInventoryRow> => {
          try {
            const inventory = await getInventoryBySku(product.sku)
            return {
              product,
              inventory,
              status: 'available',
            }
          } catch (error) {
            const status = getErrorStatus(error)
            let rowStatus: InventoryRowStatus = 'unavailable'
            let errorMessage = 'Inventory information is unavailable.'

            if (status === 403) {
              rowStatus = 'permission-denied'
              errorMessage = 'Inventory view permission denied.'
            } else if (status === 404) {
              rowStatus = 'unavailable'
              errorMessage = 'No inventory record is available.'
            } else if (axios.isAxiosError(error) && error.code === 'ERR_NETWORK') {
              rowStatus = 'network-error'
              errorMessage = 'Unable to reach the inventory endpoint.'
            } else if (status !== undefined) {
              errorMessage = `Inventory request failed with status ${status}.`
            }

            return {
              product,
              inventory: null,
              status: rowStatus,
              errorMessage,
            }
          }
        },
      )

      if (cancelled || sequence !== requestSequence.current) return

      const availableRows = rows.filter((row) => row.status === 'available')
      const unavailableCount = rows.length - availableRows.length
      const networkErrorCount = rows.filter(
        (row) => row.status === 'network-error',
      ).length
      const permissionDeniedCount = rows.filter(
        (row) => row.status === 'permission-denied',
      ).length

      const totalQuantityOnHand = availableRows.length > 0
        ? availableRows.reduce(
            (total, row) => total + (row.inventory?.quantity_on_hand ?? 0),
            0,
          )
        : null
      const totalQuantityReserved = availableRows.length > 0
        ? availableRows.reduce(
            (total, row) => total + (row.inventory?.quantity_reserved ?? 0),
            0,
          )
        : null
      const totalQuantityAvailable = availableRows.length > 0
        ? availableRows.reduce(
            (total, row) => total + (row.inventory?.quantity_available ?? 0),
            0,
          )
        : null

      let status: DashboardData['status'] = 'success'
      if (permissionDeniedCount === rows.length) {
        status = 'permission-denied'
      } else if (
        networkErrorCount === rows.length &&
        availableRows.length === 0
      ) {
        status = 'network-error'
      }

      setData({
        status,
        products,
        rows,
        totalQuantityOnHand,
        totalQuantityReserved,
        totalQuantityAvailable,
        isPartial: unavailableCount > 0,
        unavailableInventoryCount: unavailableCount,
        networkErrorCount,
        permissionDeniedCount,
      })
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [requestKey])

  return { data, retry }
}
