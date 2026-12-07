import { useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { getProduct } from '@/features/products/api/products.api'
import type { ProductResponse } from '@/features/products/types/products'
import { normalizeApiError } from '@/lib/api/errors'

type ProductDetailSheetProps = {
  open: boolean
  productId: number | null
  onOpenChange: (open: boolean) => void
  onEdit: (product: ProductResponse) => void
}

export function ProductDetailSheet({
  open,
  productId,
  onOpenChange,
  onEdit,
}: ProductDetailSheetProps) {
  const [product, setProduct] = useState<ProductResponse | null>(null)
  const [isLoading, setIsLoading] = useState(open && productId !== null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!open || productId === null) return

    let cancelled = false

    void getProduct(productId)
      .then((result) => {
        if (!cancelled) setProduct(result)
      })
      .catch((error: unknown) => {
        if (!cancelled) setErrorMessage(normalizeApiError(error).message)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [open, productId])

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full p-0 sm:max-w-lg">
        <SheetHeader className="border-b">
          <SheetTitle>Product details</SheetTitle>
          <SheetDescription>
            Complete information for the selected product.
          </SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <LoaderCircle className="size-5 animate-spin text-primary" />
          </div>
        ) : errorMessage ? (
          <div className="p-5">
            <div
              role="alert"
              className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
            >
              {errorMessage}
            </div>
          </div>
        ) : product ? (
          <div className="flex flex-1 flex-col overflow-y-auto">
            <dl className="divide-y divide-border p-5">
              {[
                ['Name', product.name],
                ['SKU', product.sku],
                ['Brand', product.brand],
                ['Category', product.category],
                ['Description', product.description ?? 'No description'],
                [
                  'Created',
                  new Date(product.created_at).toLocaleString(),
                ],
                [
                  'Updated',
                  new Date(product.updated_at).toLocaleString(),
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[110px_1fr] gap-4 py-3 text-sm"
                >
                  <dt className="font-medium text-muted-foreground">{label}</dt>
                  <dd className="break-words text-foreground">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto border-t p-5">
              <button
                type="button"
                className="h-9 w-full rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
                onClick={() => onEdit(product)}
              >
                Edit product
              </button>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
