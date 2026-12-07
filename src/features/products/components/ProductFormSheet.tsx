import { useEffect, useState, type FormEvent } from 'react'
import axios from 'axios'
import { LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import {
  createProduct,
  getProduct,
  updateProduct,
} from '@/features/products/api/products.api'
import type {
  ProductCreateRequest,
  ProductResponse,
  ProductUpdateRequest,
} from '@/features/products/types/products'
import { normalizeApiError } from '@/lib/api/errors'

type ProductFormSheetProps = {
  open: boolean
  mode: 'create' | 'edit'
  productId?: number
  onOpenChange: (open: boolean) => void
  onSaved: (product: ProductResponse) => void
}

type FieldErrors = Partial<
  Record<'name' | 'sku' | 'brand' | 'category' | 'description', string>
>

const EMPTY_FORM: ProductCreateRequest = {
  name: '',
  sku: '',
  brand: '',
  category: '',
  description: null,
}

export function ProductFormSheet({
  open,
  mode,
  productId,
  onOpenChange,
  onSaved,
}: ProductFormSheetProps) {
  const [form, setForm] = useState<ProductCreateRequest>(EMPTY_FORM)
  const [original, setOriginal] = useState<ProductResponse | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(open && mode === 'edit')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return

    if (mode === 'create') {
      return
    }

    if (!productId) return

    let cancelled = false
    void getProduct(productId)
      .then((product) => {
        if (cancelled) return
        setOriginal(product)
        setForm({
          name: product.name,
          sku: product.sku,
          brand: product.brand,
          category: product.category,
          description: product.description,
        })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        const apiError = normalizeApiError(error)
        setErrorMessage(apiError.message)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [open, mode, productId])

  function validate(): FieldErrors {
    const errors: FieldErrors = {}
    if (!form.name.trim()) errors.name = 'Name is required.'
    else if (form.name.trim().length > 150) errors.name = 'Maximum 150 characters.'

    if (!form.sku.trim()) errors.sku = 'SKU is required.'
    else if (form.sku.trim().length > 100) errors.sku = 'Maximum 100 characters.'

    if (!form.brand.trim()) errors.brand = 'Brand is required.'
    else if (form.brand.trim().length > 100) errors.brand = 'Maximum 100 characters.'

    if (!form.category.trim()) errors.category = 'Category is required.'
    else if (form.category.trim().length > 100) errors.category = 'Maximum 100 characters.'

    if (form.description?.trim() && form.description.trim().length > 500) {
      errors.description = 'Maximum 500 characters.'
    }
    return errors
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    const description = form.description?.trim() || null
    setIsSubmitting(true)

    try {
      if (mode === 'create') {
        const payload: ProductCreateRequest = {
          name: form.name.trim(),
          sku: form.sku.trim(),
          brand: form.brand.trim(),
          category: form.category.trim(),
          description,
        }
        const saved = await createProduct(payload)
        onSaved(saved)
        onOpenChange(false)
        return
      }

      if (!original) {
        setErrorMessage('Product details are not ready for editing.')
        return
      }

      const payload: ProductUpdateRequest = {}
      if (form.name.trim() !== original.name) payload.name = form.name.trim()
      if (form.sku.trim() !== original.sku) payload.sku = form.sku.trim()
      if (form.brand.trim() !== original.brand) payload.brand = form.brand.trim()
      if (form.category.trim() !== original.category) {
        payload.category = form.category.trim()
      }
      if (description !== original.description) payload.description = description

      if (Object.keys(payload).length === 0) {
        setErrorMessage('Change at least one field before saving.')
        return
      }

      const saved = await updateProduct(original.id, payload)
      onSaved(saved)
      onOpenChange(false)
    } catch (error) {
      const apiError = normalizeApiError(error)

      if (axios.isAxiosError(error) && error.response?.status === 422) {
        const data = error.response.data as {
          detail?: Array<{ loc?: Array<string | number>; msg: string }>
        }
        const nextErrors: FieldErrors = {}
        for (const detail of data.detail ?? []) {
          const field = detail.loc?.at(-1)
          if (
            field === 'name'
            || field === 'sku'
            || field === 'brand'
            || field === 'category'
            || field === 'description'
          ) {
            nextErrors[field] = detail.msg
          }
        }
        setFieldErrors(nextErrors)
        setErrorMessage('Please correct the highlighted fields.')
      } else if (apiError.status === 409) {
        if (apiError.message.toLowerCase().includes('sku')) {
          setFieldErrors({ sku: apiError.message })
        }
        setErrorMessage(apiError.message)
      } else if (apiError.status === 404) {
        setErrorMessage(apiError.message)
      } else if (apiError.status === 403) {
        setErrorMessage(apiError.message)
      } else {
        setErrorMessage(apiError.message)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  function fieldProps(field: keyof FieldErrors) {
    return {
      'aria-invalid': Boolean(fieldErrors[field]),
      'aria-describedby': fieldErrors[field]
        ? `${field}-error`
        : undefined,
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full p-0 sm:max-w-lg">
        <SheetHeader className="border-b">
          <SheetTitle>
            {mode === 'create' ? 'Create product' : 'Edit product'}
          </SheetTitle>
          <SheetDescription>
            {mode === 'create'
              ? 'Add a product to the OpsPilot catalog.'
              : 'Update the product fields supported by the backend.'}
          </SheetDescription>
        </SheetHeader>

        {isLoading ? (
          <div className="flex flex-1 items-center justify-center">
            <LoaderCircle className="size-5 animate-spin text-primary" />
          </div>
        ) : (
          <form className="flex flex-1 flex-col overflow-y-auto" onSubmit={handleSubmit}>
            <div className="space-y-5 p-5">
              {errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                  {errorMessage}
                </div>
              ) : null}

              {(
                [
                  ['name', 'Name', 'Name', 150],
                  ['sku', 'SKU', 'SKU', 100],
                  ['brand', 'Brand', 'Brand', 100],
                  ['category', 'Category', 'Category', 100],
                ] as const
              ).map(([field, label, placeholder, maxLength]) => (
                <div key={field} className="space-y-2">
                  <label htmlFor={field} className="text-sm font-medium">
                    {label}
                  </label>
                  <Input
                    id={field}
                    value={form[field]}
                    maxLength={maxLength}
                    placeholder={placeholder}
                    disabled={isSubmitting}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        [field]: event.target.value,
                      }))
                    }
                    {...fieldProps(field)}
                  />
                  {fieldErrors[field] ? (
                    <p id={`${field}-error`} className="text-xs text-destructive">
                      {fieldErrors[field]}
                    </p>
                  ) : null}
                </div>
              ))}

              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium">
                  Description
                </label>
                <textarea
                  id="description"
                  value={form.description ?? ''}
                  maxLength={500}
                  disabled={isSubmitting}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  className="min-h-28 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  {...fieldProps('description')}
                />
                {fieldErrors.description ? (
                  <p id="description-error" className="text-xs text-destructive">
                    {fieldErrors.description}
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
                ) : mode === 'create' ? (
                  'Create product'
                ) : (
                  'Save changes'
                )}
              </Button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  )
}
