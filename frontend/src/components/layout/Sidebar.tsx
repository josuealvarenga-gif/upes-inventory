'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  Briefcase,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Database,
  Fingerprint,
  History,
  Gauge,
  Hammer,
  Home,
  LayoutDashboard,
  Layers,
  LogOut,
  MapPin,
  Package,
  Send,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Truck,
  Upload,
  Users,
  UsersRound,
  Warehouse,
  Wrench,
  X,
} from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { cn } from '@/lib/utils';
import { isAdminRole, isSuperAdmin, roleAccent } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import type { PermissionModule } from '@/types';

export type NavItem = { href: string; label: string; icon: typeof LayoutDashboard; module?: PermissionModule; adminOnly?: boolean };
export type NavGroup = { title: string | null; items: NavItem[] };

// Grouped by real task flow rather than build order: entry point, then daily
// operation, work management, org support, monitoring/control, tools, and
// admin last. Each group is gated per-item by the dynamic permission matrix
// (or role for the hard-locked admin screens) — see filterGroups() below.
// Exported so the Home page can mirror these exact same sections/order
// instead of maintaining a second, driftable copy of the grouping.
export const NAV_GROUPS: NavGroup[] = [
  {
    title: null,
    items: [
      { href: '/dashboard', label: 'Inicio', icon: Home, module: 'dashboard' },
      { href: '/dashboard/summary', label: 'Resumen', icon: LayoutDashboard, module: 'dashboard' },
    ],
  },
  {
    title: 'Operación diaria',
    items: [
      { href: '/dashboard/items', label: 'Artículos', icon: Boxes, module: 'items' },
      { href: '/dashboard/categories', label: 'Categorías', icon: Tags, module: 'categories' },
      { href: '/dashboard/locations', label: 'Ubicaciones', icon: MapPin, module: 'locations' },
      { href: '/dashboard/suppliers', label: 'Proveedores', icon: Truck, module: 'suppliers' },
      { href: '/dashboard/serials', label: 'Números de serie', icon: Fingerprint, module: 'item_serials' },
      { href: '/dashboard/lots', label: 'Lotes', icon: Layers, module: 'item_lots' },
      { href: '/dashboard/movements', label: 'Movimientos', icon: Warehouse, module: 'movements' },
      { href: '/dashboard/transfers', label: 'Transferencias', icon: ShoppingCart, module: 'transfers' },
    ],
  },
  {
    title: 'Gestión de trabajo',
    items: [
      { href: '/dashboard/requests', label: 'Solicitudes de salida', icon: Send, module: 'resource_requests' },
      { href: '/dashboard/purchase-orders', label: 'Órdenes de compra', icon: Package, module: 'purchase_orders' },
      { href: '/dashboard/work-orders', label: 'Órdenes de trabajo', icon: ClipboardList, module: 'work_orders' },
      { href: '/dashboard/physical-counts', label: 'Conteos físicos', icon: Hammer, module: 'physical_counts' },
      { href: '/dashboard/tool-loans', label: 'Préstamo de herramientas', icon: Wrench, module: 'tool_loans' },
      { href: '/dashboard/warranty-claims', label: 'Garantías (RMA)', icon: ShieldCheck, module: 'warranty_claims' },
      { href: '/dashboard/calendar', label: 'Calendario', icon: CalendarDays, module: 'calendar' },
    ],
  },
  {
    title: 'Organización',
    items: [
      { href: '/dashboard/technicians', label: 'Técnicos', icon: UsersRound, module: 'technicians' },
      { href: '/dashboard/crews', label: 'Cuadrillas', icon: UsersRound, module: 'crews' },
      { href: '/dashboard/vehicles', label: 'Vehículos', icon: Truck, module: 'vehicles' },
      { href: '/dashboard/projects', label: 'Proyectos', icon: Briefcase, module: 'projects' },
      { href: '/dashboard/clients', label: 'Clientes', icon: Users, module: 'clients' },
    ],
  },
  {
    title: 'Control y alertas',
    items: [
      { href: '/dashboard/alerts', label: 'Alertas', icon: AlertTriangle, module: 'alerts' },
      { href: '/dashboard/reports', label: 'Reportes', icon: BarChart3, module: 'reports' },
      { href: '/dashboard/kpis', label: 'Indicadores (KPIs)', icon: Gauge, module: 'kpis' },
    ],
  },
  {
    title: 'Herramientas',
    items: [
      { href: '/dashboard/bulk-import', label: 'Carga masiva', icon: Upload, module: 'bulk_imports' },
      // Hard-locked to role===admin (mirrors the API route), not the dynamic
      // permission matrix — see ADMIN_ONLY hrefs below.
      { href: '/dashboard/database', label: 'Base de datos', icon: Database, adminOnly: true },
    ],
  },
  {
    title: 'Administración',
    items: [
      { href: '/dashboard/users', label: 'Usuarios', icon: Users, module: 'users' },
      { href: '/dashboard/permissions', label: 'Permisos', icon: ShieldCheck, adminOnly: true },
      { href: '/dashboard/audit', label: 'Auditoría', icon: History, adminOnly: true },
    ],
  },
];

function NavLink({
  href,
  label,
  icon: Icon,
  pathname,
  onClick,
  collapsed,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  pathname: string;
  onClick: () => void;
  collapsed: boolean;
}) {
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        collapsed && 'lg:justify-center lg:px-2',
        isActive
          ? 'bg-surface-sidebar-active text-white shadow-inner'
          : 'text-slate-300 hover:bg-surface-sidebar-hover hover:text-white'
      )}
    >
      <Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-primary-300' : 'text-slate-400')} />
      <span className={cn(collapsed && 'lg:hidden')}>{label}</span>
    </Link>
  );
}

/** Which collapsible group (if any) owns the current route, matched by href prefix. */
function groupTitleForPath(pathname: string): string | null {
  for (const group of NAV_GROUPS) {
    if (!group.title) continue;
    if (group.items.some((item) => pathname.startsWith(item.href))) return group.title;
  }
  return null;
}

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { sidebarOpen, closeSidebar } = useUiStore();
  const { sidebarCollapsed, toggleSidebarCollapsed } = useUiStore();
  const role = useAuthStore((state) => state.user?.role);
  const permissions = useAuthStore((state) => state.permissions);
  const clearSession = useAuthStore((state) => state.clearSession);

  // Groups start collapsed — only Home/Resumen (the ungrouped section) are
  // always visible. The group that owns the current route auto-expands (so
  // landing on a nested page like /dashboard/items highlights its section)
  // without forcing every other group open too; the user's own toggles are
  // preserved as they navigate.
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => {
    const active = groupTitleForPath(pathname);
    return active ? new Set([active]) : new Set();
  });

  useEffect(() => {
    const active = groupTitleForPath(pathname);
    if (!active) return;
    setExpandedGroups((prev) => (prev.has(active) ? prev : new Set(prev).add(active)));
  }, [pathname]);

  function toggleGroup(title: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  }

  async function handleLogout() {
    try {
      await authApi.logout();
    } catch {
      // Even if the request fails, we still clear the local session.
    } finally {
      clearSession();
      toast.success('Sesión cerrada.');
      router.push('/login');
    }
  }

  // super_admin ignores the permission matrix entirely and always sees every
  // tab — this bypass mirrors the backend's PermissionService::can() short
  // circuit, so the sidebar can never disagree with what the API allows.
  const bypassPermissions = isSuperAdmin(role);

  function isVisible(item: NavItem): boolean {
    if (bypassPermissions) return true;
    if (item.adminOnly) return isAdminRole(role);
    // Optimistic while permissions are still loading, so the sidebar doesn't
    // flash empty; the dashboard layout enforces the real guard once
    // permissions arrive.
    return item.module ? (permissions ? !!permissions[item.module]?.view : true) : true;
  }

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(isVisible),
  })).filter((group) => group.items.length > 0);

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={closeSidebar} />
      )}

      <aside
        className={cn(
          // lg:static (vs. fixed) drops out of the mobile overlay so the
          // sidebar sits in normal flow beside the content on desktop — but
          // that also drops `inset-y-0`'s height, so lg:h-screen restores a
          // firm 100vh box. Without it, the header/nav/footer flex column
          // below just grows past the viewport with enough nav items,
          // pushing "Cerrar sesión" out to a page-level scroll instead of
          // staying pinned at the bottom of the sidebar itself.
          'fixed inset-y-0 left-0 z-40 flex w-64 -translate-x-full transform flex-col border-r border-t-4 border-surface-sidebar-border bg-surface-sidebar shadow-xl transition-all lg:static lg:h-screen lg:translate-x-0',
          roleAccent(role).borderClass,
          sidebarOpen && 'translate-x-0',
          sidebarCollapsed && 'lg:w-[72px]'
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-surface-sidebar-border px-5">
          <span className={cn('text-lg font-bold text-white', sidebarCollapsed && 'lg:hidden')}>
            UPES Inventory
          </span>
          <span className={cn('hidden text-lg font-bold text-primary-300', sidebarCollapsed && 'lg:block')}>
            U
          </span>
          <button
            className="hidden rounded p-1 text-slate-400 hover:bg-surface-sidebar-hover hover:text-white lg:block"
            onClick={toggleSidebarCollapsed}
            aria-label={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
            title={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            className="flex h-11 w-11 items-center justify-center text-slate-300 lg:hidden"
            onClick={closeSidebar}
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          {visibleGroups.map((group, index) => {
            // The ungrouped section (Home/Resumen) is always shown; every
            // other group respects the accordion state regardless of
            // icon-only mode, so landing on Home really does show just
            // those two until a group is expanded.
            const isExpanded = !group.title || expandedGroups.has(group.title);

            return (
              <div key={group.title ?? `group-${index}`} className={index > 0 ? 'mt-4' : undefined}>
                {group.title && (
                  <button
                    onClick={() => toggleGroup(group.title as string)}
                    className={cn(
                      'mb-1 flex w-full items-center justify-between rounded-lg px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-slate-300',
                      sidebarCollapsed && 'lg:hidden'
                    )}
                    aria-expanded={isExpanded}
                  >
                    {group.title}
                    <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', isExpanded && 'rotate-180')} />
                  </button>
                )}
                {isExpanded && (
                  <div className="flex flex-col gap-1">
                    {group.items.map(({ href, label, icon }) => (
                      <NavLink
                        key={href}
                        href={href}
                        label={label}
                        icon={icon}
                        pathname={pathname}
                        onClick={closeSidebar}
                        collapsed={sidebarCollapsed}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-surface-sidebar-border p-3">
          <button
            onClick={handleLogout}
            title={sidebarCollapsed ? 'Cerrar sesión' : undefined}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-surface-sidebar-hover hover:text-red-300',
              sidebarCollapsed && 'lg:justify-center lg:px-2'
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className={cn(sidebarCollapsed && 'lg:hidden')}>Cerrar sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
}
