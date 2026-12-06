import type { LucideIcon } from 'lucide-react'
import {
  ArrowLeftRight,
  Bot,
  Boxes,
  LayoutDashboard,
  Package,
  Settings,
  UserRound,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from 'cn'

type SidebarProps = {
  onNavigate?: () => void
}

type NavigationItem = {
  label: string
  to: string
  icon: LucideIcon
}

const navigationItems: NavigationItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Products', to: '/products', icon: Package },
  { label: 'Inventory', to: '/inventory', icon: Boxes },
  { label: 'Movements', to: '/movements', icon: ArrowLeftRight },
  { label: 'AI Assistant', to: '/ai-assistant', icon: Bot },
]

export function SidebarContent({ onNavigate }: SidebarProps) {
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-[var(--app-header-height)] items-center border-b border-sidebar-border px-5">
        <NavLink
          to="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_6px_16px_color-mix(in_oklch,var(--primary)_25%,transparent)]">
            <Boxes className="size-5" strokeWidth={2.2} />
          </span>
          <span>
            <span className="block font-heading text-[15px] font-semibold leading-none">
              OpsPilot
            </span>
            <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
              Operations
            </span>
          </span>
        </NavLink>
      </div>

      <nav className="flex-1 px-3 py-5" aria-label="Main navigation">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Workspace
        </p>
        <div className="space-y-1">
          {navigationItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group flex h-10 items-center gap-3 rounded-lg px-3 text-[13px] font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-[0_4px_12px_color-mix(in_oklch,var(--primary)_18%,transparent)]'
                      : 'text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        'size-[18px]',
                        isActive ? 'text-primary-foreground' : 'text-muted-foreground',
                      )}
                      strokeWidth={1.8}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </div>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-sidebar-accent"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium">Account</span>
            <span className="block truncate text-[11px] text-muted-foreground">
              Profile and settings
            </span>
          </span>
          <Settings className="size-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[var(--app-sidebar-width)] border-r border-sidebar-border lg:block">
      <SidebarContent />
    </aside>
  )
}
