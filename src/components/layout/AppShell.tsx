import { Outlet } from 'react-router-dom'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'

export function AppShell() {
  return (
    <div className="relative min-h-screen bg-[var(--app-canvas)] text-foreground">
      {/* Subtle architectural column grid & restrained ambient violet lighting */}
      <div
        aria-hidden="true"
        className="ops-grid-lines pointer-events-none fixed inset-0 opacity-45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[var(--app-sidebar-width)] top-0 hidden h-[360px] w-[520px] -translate-x-1/3 rounded-full bg-[radial-gradient(circle,oklch(0.54_0.23_282_/_11%)_0%,oklch(0.58_0.24_304_/_4%)_45%,transparent_72%)] blur-3xl lg:block"
      />

      <Sidebar />

      <div className="relative z-10 flex min-h-screen flex-col lg:pl-[var(--app-sidebar-width)]">
        <Topbar />
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
