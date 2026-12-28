import { useState } from 'react'
import { ChevronRight, LogOut, Menu } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { SidebarContent } from '@/components/layout/Sidebar'
import { useAuth } from '@/features/auth/hooks/useAuth'

const routeTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/products': 'Products',
  '/inventory': 'Inventory',
  '/movements': 'Movements',
  '/ai-assistant': 'AI Assistant',
}

export function Topbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false)
  const title = routeTitles[location.pathname] ?? 'OpsPilot'

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-20 flex h-[var(--app-header-height)] items-center border-b border-white/[0.07] bg-[var(--app-canvas)]/88 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <Sheet
            open={mobileNavigationOpen}
            onOpenChange={setMobileNavigationOpen}
          >
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open navigation"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[var(--app-sidebar-width)] border-r border-sidebar-border bg-sidebar p-0"
              showCloseButton={false}
            >
              <SidebarContent
                onNavigate={() => setMobileNavigationOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-1.5"
          >
            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7a7680] sm:inline">
              OpsPilot
            </span>
            <ChevronRight
              className="hidden size-3.5 shrink-0 text-[#5d5963] sm:inline"
              aria-hidden="true"
            />
            <span className="truncate font-display text-[20px] font-semibold uppercase leading-none tracking-[0.04em] text-foreground">
              {title}
            </span>
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="hidden items-center gap-2 rounded-[4px] border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[11px] font-medium text-[#b8b4bd] sm:inline-flex">
            <span
              className="size-1.5 rounded-full bg-success"
              aria-hidden="true"
            />
            Authenticated
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="text-[#c7c3cb] hover:border-destructive/35 hover:bg-destructive-muted hover:text-destructive"
          >
            <LogOut className="size-3.5" />
            <span>Sign out</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
