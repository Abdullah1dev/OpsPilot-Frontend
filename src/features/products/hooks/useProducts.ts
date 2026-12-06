import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { getProducts } from '@/features/products/api/products.api'
import type { ProductResponse } from '@/features/products/types/products'

export type ProductsStatus =
  | 'loading'
  | 'success'
  | 'empty'
  | 'permission-denied'
  | 'network-error'
  | 'error'

type ProductsState = {
  status: ProductsStatus
  products: ProductResponse[]
  errorMessage: string | null
}

const INITIAL_STATE: ProductsState = {
  status: 'loading',
  products: [],
  errorMessage: null,
}

export function useProducts() {
  const [state, setState] = useState<ProductsState>(INITIAL_STATE)
  const [requestKey, setRequestKey] = useState(0)
  const sequence = useRef(0)

  const retry = useCallback(() => {
    setState({
      status: 'loading',
      products: [],
      errorMessage: null,
    })
    setRequestKey((current) => current + 1)
  }, [])

  useEffect(() => {
    const currentSequence = ++sequence.current
    let cancelled = false

    async function load() {
      try {
        const products = await getProducts()
        if (cancelled || currentSequence !== sequence.current) return

        setState({
          status: products.length === 0 ? 'empty' : 'success',
          products,
          errorMessage: null,
        })
      } catch (error) {
        if (cancelled || currentSequence !== sequence.current) return

        if (axios.isAxiosError(error)) {
          if (error.response?.status === 403) {
            setState({
              status: 'permission-denied',
              products: [],
              errorMessage:
                'You do not have permission to view products.',
            })
            return
          }
          if (error.code === 'ERR_NETWORK') {
            setState({
              status: 'network-error',
              products: [],
              errorMessage:
                'Unable to reach OpsPilot. Check that the backend is running.',
            })
            return
          }
        }

        setState({
          status: 'error',
          products: [],
          errorMessage: 'The product list could not be loaded.',
        })
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [requestKey])

  return { ...state, retry }
}
