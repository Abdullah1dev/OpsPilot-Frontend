import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'

export function AppShell() {
  return (
    <div className="min-h-screen bg-[var(--app-content-bg)] text-foreground">
      <Sidebar />
      <div className="min-h-screen lg:pl-[var(--app-sidebar-width)]">
        <Topbar />
        <Outlet />
      </div>
    </div>
  )
}
