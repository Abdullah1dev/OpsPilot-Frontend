import { useState, type FormEvent } from 'react'
import axios from 'axios'
import { LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { createInventoryMovement } from '@/features/inventory/api/inventory.api'
import type {
  InventoryMovementCreateRequest,
  InventoryMovementResponse,
  InventoryMovementType,
} from '@/features/inventory/types/inventory'
import { normalizeApiError } from '@/lib/api/errors'

type InventoryMovementFormSheetProps = {
  open: boolean
  product: { id: number; name: string; sku: string } | null
  products?: { id: number; name: string; sku: string }[]
  productsLoading?: boolean
  productsError?: boolean
  onOpenChange: (open: boolean) => void
  onSaved: (
    product: { id: number; name: string; sku: string },
    movement: InventoryMovementResponse,
  ) => void
}

type MovementField = 'product' | 'movement_type' | 'quantity' | 'notes'
type FieldErrors = Partial<Record<MovementField, string>>

export function InventoryMovementFormSheet({
  open,
  product,
  products,
  productsLoading = false,
  productsError = false,
  onOpenChange,
  onSaved,
}: InventoryMovementFormSheetProps) {
  const [selectedProductId, setSelectedProductId] = useState('')
  const [movementType, setMovementType] =
    useState<InventoryMovementType>('RECEIPT')
  const [quantity, setQuantity] = useState('1')
  const [notes, setNotes] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selectedProduct =
    product ??
    products?.find((item) => String(item.id) === selectedProductId) ??
    null

  function validate(): FieldErrors {
    const errors: FieldErrors = {}
    const parsedQuantity = Number(quantity)

    if (!quantity.trim() || !Number.isInteger(parsedQuantity)) {
      errors.quantity = 'Enter a whole-number quantity.'
    } else if (parsedQuantity < 0) {
      errors.quantity = 'Quantity cannot be negative.'
    } else if (
      movementType !== 'ADJUSTMENT' &&
      parsedQuantity === 0
    ) {
      errors.quantity = 'Receipt and issue quantities must be greater than zero.'
    }

    if (notes.length > 500) {
      errors.notes = 'Notes cannot exceed 500 characters.'
    }

    return errors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    const errors = validate()
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) return
    if (!selectedProduct) {
      setFieldErrors({ product: 'Select a product before recording a movement.' })
      setErrorMessage('Select a product before recording a movement.')
      return
    }

    setIsSubmitting(true)

    try {
      const payload: InventoryMovementCreateRequest = {
        movement_type: movementType,
        quantity: Number(quantity),
        notes: notes.trim() || null,
      }
      const movement = await createInventoryMovement(
        selectedProduct.id,
        payload,
      )
      onSaved(selectedProduct, movement)
      onOpenChange(false)
    } catch (error) {
      const apiError = normalizeApiError(error)
      const nextErrors: FieldErrors = {}

      for (const detail of apiError.validationErrors ?? []) {
        const field = detail.loc?.at(-1)
        if (
          field === 'movement_type' ||
          field === 'quantity' ||
          field === 'notes'
        ) {
          nextErrors[field] = detail.msg
        }
      }

      setFieldErrors(nextErrors)
      if (nextErrors && Object.keys(nextErrors).length > 0) {
        setErrorMessage('Please correct the highlighted fields.')
      } else if (apiError.status === 401) {
        setErrorMessage('Your session expired. Sign in again to continue.')
      } else if (apiError.status === 403) {
        setErrorMessage(
          'You do not have permission to record inventory movements.',
        )
      } else if (apiError.status === 404) {
        setErrorMessage(
          'The selected product could not be found. Refresh and choose another product.',
        )
      } else if (apiError.status === 400) {
        const isGenericStatusMessage = apiError.message.startsWith(
          'Request failed with status code',
        )
        setErrorMessage(
          isGenericStatusMessage
            ? 'The movement could not be recorded. Check the quantity and available stock.'
            : apiError.message,
        )
      } else if (apiError.status !== undefined && apiError.status >= 500) {
        setErrorMessage(
          'OpsPilot could not save this movement because of a server error. Try again shortly.',
        )
      } else if (axios.isAxiosError(error) && !error.response) {
        setErrorMessage(
          'Unable to reach OpsPilot. Check the connection and try again.',
        )
      } else {
        setErrorMessage(apiError.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!isSubmitting) onOpenChange(nextOpen)
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent side="right" className="w-full p-0 sm:max-w-lg">
        <SheetHeader className="border-b">
          <SheetTitle>Record inventory movement</SheetTitle>
          <SheetDescription>
            {selectedProduct
              ? `${selectedProduct.name} · SKU ${selectedProduct.sku}`
              : 'Choose a product to continue.'}
          </SheetDescription>
        </SheetHeader>

        {product || (products && products.length > 0) ? (
          <form
            className="flex flex-1 flex-col overflow-y-auto"
            onSubmit={handleSubmit}
          >
            <div className="space-y-5 p-5">
              {errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                  {errorMessage}
                </div>
              ) : null}

              {products !== undefined && !product ? (
                <div className="space-y-2">
                  <label htmlFor="movement-product" className="text-sm font-medium">
                    Product
                  </label>
                  <select
                    id="movement-product"
                    value={selectedProductId}
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setSelectedProductId(event.target.value)
                      setFieldErrors((current) => ({
                        ...current,
                        product: undefined,
                      }))
                    }}
                    aria-invalid={Boolean(fieldErrors.product)}
                    aria-describedby={
                      fieldErrors.product ? 'movement-product-error' : undefined
                    }
                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
                  >
                    <option value="">Select a product</option>
                    {products.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} · SKU {item.sku}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.product ? (
                    <p
                      id="movement-product-error"
                      className="text-xs text-destructive"
                    >
                      {fieldErrors.product}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="space-y-2">
                <label
                  htmlFor="movement-type"
                  className="text-sm font-medium"
                >
                  Movement type
                </label>
                <select
                  id="movement-type"
                  value={movementType}
                  disabled={isSubmitting}
                  onChange={(event) => {
                    setMovementType(
                      event.target.value as InventoryMovementType,
                    )
                    setFieldErrors((current) => ({
                      ...current,
                      quantity: undefined,
                    }))
                  }}
                  aria-invalid={Boolean(fieldErrors.movement_type)}
                  aria-describedby={
                    fieldErrors.movement_type
                      ? 'movement-type-error'
                      : undefined
                  }
                  className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
                >
                  <option value="RECEIPT">Receipt</option>
                  <option value="ISSUE">Issue</option>
                  <option value="ADJUSTMENT">Adjustment</option>
                </select>
                {fieldErrors.movement_type ? (
                  <p
                    id="movement-type-error"
                    className="text-xs text-destructive"
                  >
                    {fieldErrors.movement_type}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label htmlFor="movement-quantity" className="text-sm font-medium">
                  {movementType === 'ADJUSTMENT'
                    ? 'New quantity on hand'
                    : 'Quantity'}
                </label>
                <Input
                  id="movement-quantity"
                  type="number"
                  inputMode="numeric"
                  min={movementType === 'ADJUSTMENT' ? 0 : 1}
                  step={1}
                  value={quantity}
                  disabled={isSubmitting}
                  onChange={(event) => setQuantity(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.quantity)}
                  aria-describedby={
                    fieldErrors.quantity ? 'movement-quantity-error' : undefined
                  }
                />
                <p className="text-xs text-muted-foreground">
                  {movementType === 'ADJUSTMENT'
                    ? 'Adjustment quantity sets the target on-hand amount and cannot be less than reserved stock.'
                    : 'Enter a whole number greater than zero.'}
                </p>
                {fieldErrors.quantity ? (
                  <p
                    id="movement-quantity-error"
                    className="text-xs text-destructive"
                  >
                    {fieldErrors.quantity}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <label htmlFor="movement-notes" className="text-sm font-medium">
                  Notes <span className="text-muted-foreground">(optional)</span>
                </label>
                <textarea
                  id="movement-notes"
                  value={notes}
                  maxLength={500}
                  disabled={isSubmitting}
                  onChange={(event) => setNotes(event.target.value)}
                  aria-invalid={Boolean(fieldErrors.notes)}
                  aria-describedby={
                    fieldErrors.notes ? 'movement-notes-error' : undefined
                  }
                  className="min-h-28 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
                <p className="text-right text-xs text-muted-foreground">
                  {notes.length}/500
                </p>
                {fieldErrors.notes ? (
                  <p
                    id="movement-notes-error"
                    className="text-xs text-destructive"
                  >
                    {fieldErrors.notes}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-auto flex justify-end gap-2 border-t p-5">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Saving
                  </>
                ) : (
                  'Record movement'
                )}
              </Button>
            </div>
          </form>
        ) : products !== undefined ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            {productsLoading ? (
              <>
                <LoaderCircle className="size-5 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Loading products...
                </p>
              </>
            ) : (
              <p className="max-w-sm text-sm text-muted-foreground">
                {products.length === 0
                  ? productsError
                    ? 'Products could not be loaded. Refresh movement history and try again.'
                    : 'No products are available in the catalog.'
                  : 'Select a product to record a movement.'}
              </p>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
