import type { LucideIcon } from 'lucide-react'
import {
  ArrowLeftRight,
  Bot,
  Boxes,
  LayoutDashboard,
  LogOut,
  Package,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { cn } from '@/lib/utils'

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

function formatSessionExpiry(expiresAt: number | null): string | null {
  if (expiresAt === null) return null
  return new Date(expiresAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function SidebarContent({ onNavigate }: SidebarProps) {
  const { expiresAt, logout } = useAuth()
  const navigate = useNavigate()
  const expiryLabel = formatSessionExpiry(expiresAt)

  function handleLogout() {
    onNavigate?.()
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Brand header */}
      <div className="flex h-[var(--app-header-height)] items-center border-b border-sidebar-border px-5">
        <NavLink
          to="/dashboard"
          onClick={onNavigate}
          className="group flex items-center gap-2.5 rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="flex size-8 items-center justify-center rounded-[4px] border border-primary/40 bg-primary/14 text-primary transition-colors group-hover:border-primary/70">
            <Boxes className="size-4" strokeWidth={2.1} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-sans text-[17px] font-semibold tracking-[-0.04em] text-foreground">
              ops<span className="font-light text-muted-foreground">pilot</span>
              <span className="ml-[1px] text-primary">.</span>
            </span>
            <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#7a7680]">
              Operations
            </span>
          </span>
        </NavLink>
      </div>

      {/* Navigation */}
      <nav
        className="flex-1 overflow-y-auto px-3 py-5"
        aria-label="Main navigation"
      >
        <p className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#6d6973]">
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
                    'group relative flex h-10 items-center gap-3 rounded-[4px] border px-3 text-[13.5px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    isActive
                      ? 'border-primary/30 bg-primary/[0.11] text-foreground'
                      : 'border-transparent text-[#9c99a0] hover:bg-white/[0.04] hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-1.5 left-0 w-[2px] rounded-r bg-primary"
                      />
                    ) : null}
                    <Icon
                      className={cn(
                        'size-[17px] shrink-0 transition-colors',
                        isActive
                          ? 'text-primary'
                          : 'text-[#817d87] group-hover:text-foreground',
                      )}
                      strokeWidth={isActive ? 2.1 : 1.8}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </div>
      </nav>

      {/* Session footer */}
      <div className="border-t border-sidebar-border p-3">
        <div className="rounded-[6px] border border-white/[0.07] bg-white/[0.02] p-3">
          <div className="flex items-center gap-2">
            <span
              className="size-1.5 shrink-0 rounded-full bg-success"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-foreground">
              Session active
            </span>
          </div>
          {expiryLabel ? (
            <p className="mt-1 text-[11px] text-[#7f7c85] tabular-nums">
              Expires at {expiryLabel}
            </p>
          ) : (
            <p className="mt-1 text-[11px] text-[#7f7c85]">
              Authenticated workspace
            </p>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex h-8 w-full items-center justify-center gap-2 rounded-[4px] border border-white/[0.1] bg-transparent px-3 text-xs font-medium text-[#c7c3cb] transition-colors hover:border-destructive/35 hover:bg-destructive-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <LogOut className="size-3.5 shrink-0" strokeWidth={1.9} />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[var(--app-sidebar-width)] border-r border-sidebar-border bg-sidebar lg:block">
      <SidebarContent />
    </aside>
  )
}
