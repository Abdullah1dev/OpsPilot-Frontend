import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { ProtectedRoute } from '@/app/router/ProtectedRoute'

const AppShell = lazy(() =>
  import('@/components/layout/AppShell').then(({ AppShell }) => ({
    default: AppShell,
  })),
)
const LoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then(({ LoginPage }) => ({
    default: LoginPage,
  })),
)
const DashboardPage = lazy(() =>
  import('@/features/dashboard/components/DashboardPage').then(
    ({ DashboardPage }) => ({ default: DashboardPage }),
  ),
)
const ProductsPage = lazy(() =>
  import('@/features/products/components/ProductsPage').then(
    ({ ProductsPage }) => ({ default: ProductsPage }),
  ),
)
const InventoryPage = lazy(() =>
  import('@/features/inventory/components/InventoryPage').then(
    ({ InventoryPage }) => ({ default: InventoryPage }),
  ),
)
const MovementsPage = lazy(() =>
  import('@/features/movements/components/MovementsPage').then(
    ({ MovementsPage }) => ({ default: MovementsPage }),
  ),
)
const AssistantPage = lazy(() =>
  import('@/features/ai-assistant/components/AssistantPage').then(
    ({ AssistantPage }) => ({ default: AssistantPage }),
  ),
)

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="flex min-h-[50vh] items-center justify-center px-4 text-sm text-muted-foreground"
    >
      <span className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 shadow-[var(--app-card-shadow)]">
        <LoaderCircle className="size-4 animate-spin text-primary" />
        Loading workspace…
      </span>
    </div>
  )
}

function LazyRoute({ children }: { children: ReactNode }) {
  return <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>
}

export function AppRouter() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <LazyRoute>
            <LoginPage />
          </LazyRoute>
        }
      />
      <Route
        element={
          <ProtectedRoute>
            <LazyRoute>
              <AppShell />
            </LazyRoute>
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={
            <LazyRoute>
              <DashboardPage />
            </LazyRoute>
          }
        />
        <Route
          path="/products"
          element={
            <LazyRoute>
              <ProductsPage />
            </LazyRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <LazyRoute>
              <InventoryPage />
            </LazyRoute>
          }
        />
        <Route
          path="/movements"
          element={
            <LazyRoute>
              <MovementsPage />
            </LazyRoute>
          }
        />
        <Route
          path="/ai-assistant"
          element={
            <LazyRoute>
              <AssistantPage />
            </LazyRoute>
          }
        />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
