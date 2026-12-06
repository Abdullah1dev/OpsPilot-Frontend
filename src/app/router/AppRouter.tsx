import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { FeaturePlaceholder } from '@/components/layout/FeaturePlaceholder'
import { ProtectedRoute } from '@/app/router/ProtectedRoute'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { DashboardPage } from '@/features/dashboard/components/DashboardPage'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route
          path="/dashboard"
          element={<DashboardPage />}
        />
        <Route
          path="/products"
          element={<FeaturePlaceholder title="Products" />}
        />
        <Route
          path="/inventory"
          element={<FeaturePlaceholder title="Inventory" />}
        />
        <Route
          path="/movements"
          element={<FeaturePlaceholder title="Movements" />}
        />
        <Route
          path="/ai-assistant"
          element={<FeaturePlaceholder title="AI Assistant" />}
        />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
