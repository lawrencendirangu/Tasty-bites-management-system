import { useMemo, useState } from 'react'
import {
  Bell,
  Bot,
  CalendarDays,
  ClipboardList,
  CookingPot,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreVertical,
  Settings,
  Soup,
  Table,
  UtensilsCrossed,
  Users,
  Warehouse,
} from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import brandLogo from '../../assets/hero.png'
import { useAuth } from '../../context/AuthContext'
import { canAccess, roleLabels } from '../../lib/roles'

type NavItem = {
  key: string
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  to: string
}

const navItems: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, to: '/app/dashboard' },
  { key: 'orders', label: 'Orders', icon: ClipboardList, to: '/app/orders' },
  { key: 'reservations', label: 'Reservations', icon: CalendarDays, to: '/app/reservations' },
  { key: 'tables', label: 'Tables', icon: Table, to: '/app/tables' },
  { key: 'menu', label: 'Menu', icon: UtensilsCrossed, to: '/app/menu' },
  { key: 'kitchen', label: 'Kitchen Display', icon: CookingPot, to: '/app/kitchen' },
  { key: 'customers', label: 'Customers', icon: Users, to: '/app/customers' },
  { key: 'inventory', label: 'Inventory', icon: Warehouse, to: '/app/inventory' },
  { key: 'staff', label: 'Staff', icon: Users, to: '/app/staff' },
  { key: 'reports', label: 'Reports', icon: Soup, to: '/app/reports' },
  { key: 'ai', label: 'AI Assistant', icon: Bot, to: '/app/ai' },
  { key: 'settings', label: 'Settings', icon: Settings, to: '/app/settings' },
]

export function AppShell() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const displayName = user?.name ?? 'Lawrence Kimani'
  const displayEmail = user?.email ?? 'admin@tastybites.com'
  const displayRole = user ? roleLabels[user.role] : 'Administrator'
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  const filteredNavItems = useMemo(() => {
    if (!user) return []
    return navItems.filter((item) => canAccess(user.role, item.key))
  }, [user])

  const today = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date())

  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_top,_rgba(68,52,28,0.22)_0%,_#030303_42%,_#000000_100%)] text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(251,191,36,.08),transparent_34%,rgba(0,0,0,.08)_72%,transparent)]" />

      <div className="relative flex min-h-screen">
        <aside
          className={`glass fixed inset-y-0 left-0 z-40 w-72 border-r border-amber-500/10 bg-black/90 p-5 transition-transform lg:static lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="mb-8 flex flex-col items-center text-center">
            <div className="grid h-28 w-full place-items-center overflow-hidden rounded-3xl border border-amber-400/10 bg-black/90 p-3 shadow-[0_0_40px_rgba(251,146,60,0.06)]">
              <img src={brandLogo} alt="Tasty Bites Restaurant" className="h-full w-auto object-contain" />
            </div>
            <p className="mt-3 text-xs uppercase tracking-[0.35em] text-slate-400">Restaurant Management System</p>
          </div>

          <nav className="space-y-1">
            {filteredNavItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.key}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition ${
                      isActive
                        ? 'bg-gradient-to-r from-amber-500/35 to-amber-950/45 text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]'
                        : 'text-slate-300 hover:bg-white/4 hover:text-amber-100'
                    }`
                  }
                >
                  <Icon size={16} className="opacity-85" />
                  {item.label}
                </NavLink>
              )
            })}
          </nav>

          <div className="mt-8 rounded-2xl border border-white/5 bg-[#101010] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border border-amber-400/15 bg-gradient-to-br from-amber-400/15 to-amber-700/10 text-sm font-semibold text-amber-100">
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                  ) : (
                    initials || 'LK'
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-100">{displayName}</p>
                  <p className="truncate text-sm text-slate-400">{displayRole}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="rounded-lg border border-white/5 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-amber-100"
                aria-label="Open profile menu"
              >
                <MoreVertical size={16} />
              </button>
            </div>

            {profileMenuOpen ? (
              <div className="mt-4 space-y-2 rounded-2xl border border-amber-400/10 bg-black/80 p-3">
                <p className="truncate text-sm text-slate-400">{displayEmail}</p>
                <Link
                  to="/app/settings"
                  onClick={() => {
                    setSidebarOpen(false)
                    setProfileMenuOpen(false)
                  }}
                  className="flex items-center justify-between rounded-xl border border-amber-400/15 bg-[#1a1a1a] px-3 py-2 text-sm text-amber-100 hover:bg-[#202020]"
                >
                  <span>Profile details</span>
                  <span className="text-amber-300">›</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false)
                    void logout()
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-500/10 px-3 py-2 text-sm text-red-200 hover:bg-red-500/20"
                >
                  <LogOut size={14} />
                  Logout
                </button>
              </div>
            ) : null}
          </div>
        </aside>

        <div className="flex-1">
          <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/70 px-4 py-3 backdrop-blur-xl md:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="rounded-lg border border-slate-700 p-2 text-slate-300 lg:hidden"
                  onClick={() => setSidebarOpen((prev) => !prev)}
                >
                  <Menu size={16} />
                </button>
                <div>
                  <h1 className="font-display text-lg font-semibold">Operations Dashboard</h1>
                  <p className="text-xs text-slate-400">Welcome back. Keep service smooth and profitable.</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-300">
                <div className="hidden rounded-xl border border-sky-500/25 bg-slate-900/60 px-3 py-2 md:block">
                  {today}
                </div>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen((prev) => !prev)}
                    className="rounded-xl border border-slate-700 p-2 hover:border-sky-500/30"
                    aria-label="Open notifications"
                  >
                    <Bell size={16} />
                  </button>

                  {notificationsOpen ? (
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-white/10 bg-slate-950/95 p-3 shadow-2xl backdrop-blur">
                      <p className="text-xs uppercase tracking-wide text-slate-400">Notifications</p>
                      <div className="mt-2 space-y-2 text-xs">
                        <article className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-2 text-amber-100">
                          3 reservations are pending table assignment.
                        </article>
                        <article className="rounded-xl border border-red-500/20 bg-red-500/10 p-2 text-red-100">
                          2 inventory items are below threshold.
                        </article>
                        <article className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-2 text-sky-100">
                          Monthly report snapshot is due today.
                        </article>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        className="mt-3 w-full rounded-lg border border-slate-700 px-2 py-1 text-xs text-slate-300 hover:border-slate-500"
                      >
                        Close
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </header>

          <main className="p-4 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
