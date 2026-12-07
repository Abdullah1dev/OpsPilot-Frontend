import { useState, type FormEvent } from 'react'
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
  onOpenChange: (open: boolean) => void
  onSaved: (
    product: { id: number; name: string; sku: string },
    movement: InventoryMovementResponse,
  ) => void
}

type MovementField = 'movement_type' | 'quantity' | 'notes'
type FieldErrors = Partial<Record<MovementField, string>>

export function InventoryMovementFormSheet({
  open,
  product,
  onOpenChange,
  onSaved,
}: InventoryMovementFormSheetProps) {
  const [movementType, setMovementType] =
    useState<InventoryMovementType>('RECEIPT')
  const [quantity, setQuantity] = useState('1')
  const [notes, setNotes] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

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
    if (!product) {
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
      const movement = await createInventoryMovement(product.id, payload)
      onSaved(product, movement)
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
      setErrorMessage(
        apiError.status === 422
          ? 'Please correct the highlighted fields.'
          : apiError.message,
      )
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
            {product
              ? `${product.name} · SKU ${product.sku}`
              : 'Choose a product to continue.'}
          </SheetDescription>
        </SheetHeader>

        {product ? (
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
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
