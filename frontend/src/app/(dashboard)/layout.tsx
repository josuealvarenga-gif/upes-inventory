'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { FloatingActionButton } from '@/components/layout/FloatingActionButton';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { authApi } from '@/lib/api/auth';
import { isSuperAdmin, roleAccentCssVars } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import type { PermissionModule } from '@/types';

const MODULE_ROUTES: { prefix: string; module: PermissionModule }[] = [
  { prefix: '/dashboard/summary', module: 'dashboard' },
  { prefix: '/dashboard/items', module: 'items' },
  { prefix: '/dashboard/categories', module: 'categories' },
  { prefix: '/dashboard/locations', module: 'locations' },
  { prefix: '/dashboard/suppliers', module: 'suppliers' },
  { prefix: '/dashboard/movements', module: 'movements' },
  { prefix: '/dashboard/users', module: 'users' },
  { prefix: '/dashboard/bulk-import', module: 'bulk_imports' },
  { prefix: '/dashboard/requests', module: 'resource_requests' },
  { prefix: '/dashboard/calendar', module: 'calendar' },
  { prefix: '/dashboard/serials', module: 'item_serials' },
  { prefix: '/dashboard/lots', module: 'item_lots' },
  { prefix: '/dashboard/transfers', module: 'transfers' },
  { prefix: '/dashboard/work-orders', module: 'work_orders' },
  { prefix: '/dashboard/tool-loans', module: 'tool_loans' },
  { prefix: '/dashboard/warranty-claims', module: 'warranty_claims' },
  { prefix: '/dashboard/purchase-orders', module: 'purchase_orders' },
  { prefix: '/dashboard/physical-counts', module: 'physical_counts' },
  { prefix: '/dashboard/alerts', module: 'alerts' },
  { prefix: '/dashboard/reports', module: 'reports' },
  { prefix: '/dashboard/kpis', module: 'kpis' },
  { prefix: '/dashboard/technicians', module: 'technicians' },
  { prefix: '/dashboard/crews', module: 'crews' },
  { prefix: '/dashboard/vehicles', module: 'vehicles' },
  { prefix: '/dashboard/projects', module: 'projects' },
  { prefix: '/dashboard/clients', module: 'clients' },
];

// Sections that expose cross-cutting admin tooling stay fixed to the admin role
// instead of the dynamic permission matrix, matching how their API routes are gated.
const ADMIN_ONLY_ROUTES = ['/dashboard/permissions', '/dashboard/database'];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, permissions, accessToken, hasHydrated, setUser, setPermissions, clearSession } = useAuthStore();

  // sidebarCollapsed (the icon-only width toggle) is now purely a manual
  // preference via the sidebar's own chevron button — it used to auto-force
  // on the Home page, but that fought with the sidebar's own group-accordion
  // collapse (Home would show every module as a bare icon instead of just
  // "Inicio"/"Resumen" per the group-collapse behavior).

  useEffect(() => {
    // Wait for the persisted store to finish reading localStorage before
    // treating a null accessToken as "logged out". Without this, the first
    // render after any hard refresh / direct deep link sees the pre-hydration
    // default (accessToken: null), redirects to /login, and the middleware
    // immediately bounces that valid-cookie visit back to /dashboard —
    // discarding whatever nested route the user was actually on.
    if (!hasHydrated) return;

    if (!accessToken) {
      router.replace('/login');
      return;
    }

    // Always refresh from the server on mount, even if a `user` is already
    // persisted from a previous session — the persisted snapshot goes stale
    // the moment anything changes server-side (profile photo, permissions,
    // role), and previously this only fetched when `user` was null, so a
    // returning user could be stuck looking at outdated data indefinitely
    // until they logged out and back in. The persisted value still renders
    // immediately (no loading flash); this just revalidates it in the background.
    authApi
      .me()
      .then(({ user, permissions }) => {
        setUser(user);
        setPermissions(permissions);
      })
      .catch(() => {
        clearSession();
        router.replace('/login');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasHydrated, accessToken]);

  useEffect(() => {
    if (!user || !permissions) return;

    // super_admin ignores every route guard below — it has unconditional
    // access to the entire system, matching the backend's bypass.
    if (isSuperAdmin(user.role)) return;

    if (ADMIN_ONLY_ROUTES.some((route) => pathname.startsWith(route))) {
      if (user.role !== 'admin') {
        toast.error('No tienes permisos para acceder a esta sección.');
        router.replace('/dashboard');
      }
      return;
    }

    const moduleRoute = MODULE_ROUTES.find((route) => pathname.startsWith(route.prefix));

    if (moduleRoute && !permissions[moduleRoute.module]?.view) {
      toast.error('No tienes permisos para acceder a esta sección.');
      router.replace('/dashboard');
    }
  }, [pathname, user, permissions, router]);

  return (
    // h-screen + overflow-hidden caps this row to exactly the viewport height
    // instead of growing with content (min-h-screen let the whole page scroll,
    // dragging the sidebar along with it since it's position:static on desktop).
    // Only <main> below scrolls internally now, so the sidebar and its own
    // "Cerrar sesión" footer stay put regardless of how far the content scrolls.
    <div className="flex h-screen overflow-hidden bg-surface-page" style={roleAccentCssVars(user?.role)}>
      <Sidebar />
      {/* min-w-0 overrides the flex default (min-width: auto) — without it, a
          wide child (e.g. a table inside its own overflow-x-auto box) just
          grows this whole column past the viewport instead of scrolling
          inside its own box, dragging the entire page into horizontal scroll. */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-0">
        <Navbar />
        <main className="min-w-0 flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
      <FloatingActionButton />
    </div>
  );
}
