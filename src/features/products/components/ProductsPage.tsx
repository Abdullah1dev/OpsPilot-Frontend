import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Eye,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageContainer } from '@/components/layout/PageContainer'
import { PageHeader } from '@/components/layout/PageHeader'
import { useProducts } from '@/features/products/hooks/useProducts'
import { ProductDetailSheet } from '@/features/products/components/ProductDetailSheet'
import { ProductFormSheet } from '@/features/products/components/ProductFormSheet'
import type { ProductResponse } from '@/features/products/types/products'

export function ProductsPage() {
  const { status, products, errorMessage, retry } = useProducts()
  const [search, setSearch] = useState('')
  const [brand, setBrand] = useState('all')
  const [category, setCategory] = useState('all')
  const [detailId, setDetailId] = useState<number | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editId, setEditId] = useState<number | undefined>(undefined)

  const brands = useMemo(
    () => Array.from(new Set(products.map((product) => product.brand))).sort(),
    [products],
  )
  const categories = useMemo(
    () =>
      Array.from(new Set(products.map((product) => product.category))).sort(),
    [products],
  )

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter((product) => {
      const matchesSearch =
        !query
        || product.name.toLowerCase().includes(query)
        || product.sku.toLowerCase().includes(query)
        || product.brand.toLowerCase().includes(query)
        || product.category.toLowerCase().includes(query)
        || (product.description?.toLowerCase().includes(query) ?? false)
      const matchesBrand = brand === 'all' || product.brand === brand
      const matchesCategory =
        category === 'all' || product.category === category
      return matchesSearch && matchesBrand && matchesCategory
    })
  }, [products, search, brand, category])

  function openCreate() {
    setFormMode('create')
    setEditId(undefined)
    setFormOpen(true)
  }

  function openEdit(product: ProductResponse) {
    setDetailOpen(false)
    setFormMode('edit')
    setEditId(product.id)
    setFormOpen(true)
  }

  function openDetail(product: ProductResponse) {
    setDetailId(product.id)
    setDetailOpen(true)
  }

  function handleSaved() {
    retry()
  }

  return (
    <PageContainer>
      <PageHeader
        title="Products"
        description="Manage the product catalog"
        actions={
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            Create product
          </Button>
        }
      />

      {status === 'loading' ? (
        <Card className="shadow-[var(--app-card-shadow)]">
          <CardContent className="p-0">
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="h-14 border-b border-border last:border-0"
              >
                <div className="h-full animate-pulse bg-muted/30" />
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {status === 'empty' ? (
        <Card className="shadow-[var(--app-card-shadow)]">
          <CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Package className="size-5" />
            </div>
            <h2 className="font-heading text-base font-semibold">
              No products available
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              The product catalog is empty.
            </p>
            <Button className="mt-5" onClick={openCreate}>
              <Plus className="size-4" />
              Create product
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {status === 'permission-denied'
        || status === 'network-error'
        || status === 'error' ? (
        <Card className="shadow-[var(--app-card-shadow)]">
          <CardContent className="flex min-h-72 flex-col items-center justify-center text-center">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <AlertTriangle className="size-5" />
            </div>
            <h2 className="font-heading text-base font-semibold">
              {status === 'permission-denied'
                ? 'Product access restricted'
                : status === 'network-error'
                  ? 'Unable to reach OpsPilot'
                  : 'Unable to load products'}
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              {errorMessage}
            </p>
            <Button variant="outline" className="mt-5" onClick={retry}>
              <RefreshCw className="size-4" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {status === 'success' ? (
        <Card className="shadow-[var(--app-card-shadow)]">
          <CardHeader className="border-b">
            <CardTitle>Product catalog</CardTitle>
            <p className="text-sm text-muted-foreground">
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col gap-3 border-b p-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, SKU, brand, category..."
                  className="pl-9"
                  aria-label="Search products"
                />
              </div>
              <select
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
                aria-label="Filter by brand"
              >
                <option value="all">All brands</option>
                {brands.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/50"
                aria-label="Filter by category"
              >
                <option value="all">All categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <h3 className="font-heading text-sm font-semibold">
                  No matching products
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try changing your search or filters.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Brand</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {product.sku}
                      </TableCell>
                      <TableCell>{product.brand}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="max-w-72 truncate text-muted-foreground">
                        {product.description ?? '—'}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`View ${product.name}`}
                            onClick={() => openDetail(product)}
                          >
                            <Eye className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${product.name}`}
                            onClick={() => openEdit(product)}
                          >
                            <Pencil className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      ) : null}

      <ProductDetailSheet
        key={`${detailOpen ? 'open' : 'closed'}-${detailId ?? 'none'}`}
        open={detailOpen}
        productId={detailId}
        onOpenChange={setDetailOpen}
        onEdit={openEdit}
      />
      <ProductFormSheet
        key={`${formOpen ? 'open' : 'closed'}-${formMode}-${editId ?? 'new'}`}
        open={formOpen}
        mode={formMode}
        productId={editId}
        onOpenChange={setFormOpen}
        onSaved={handleSaved}
      />
    </PageContainer>
  )
}
