'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { NAV_GROUPS } from '@/components/layout/Sidebar';
import { isAdminRole, isSuperAdmin } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import type { PermissionModule } from '@/types';

// Card descriptions keyed by href — everything else (label, icon, module,
// adminOnly) is sourced straight from the sidebar's own NAV_GROUPS so the
// Home page can never drift out of sync with what the sidebar shows.
const DESCRIPTIONS: Record<string, string> = {
  '/dashboard/summary': 'Estadísticas, alertas y movimientos recientes.',
  '/dashboard/items': 'Catálogo de productos e inventario.',
  '/dashboard/categories': 'Organiza los artículos por categoría.',
  '/dashboard/locations': 'Bodegas y almacenes físicos.',
  '/dashboard/suppliers': 'Proveedores registrados.',
  '/dashboard/serials': 'Trazabilidad por número de serie.',
  '/dashboard/lots': 'Gestión de lotes de stock.',
  '/dashboard/movements': 'Historial de entradas y salidas.',
  '/dashboard/transfers': 'Traslados entre bodegas, vehículos y técnicos.',
  '/dashboard/requests': 'Solicita y aprueba salidas de inventario.',
  '/dashboard/purchase-orders': 'Compras a proveedores.',
  '/dashboard/work-orders': 'Órdenes de instalación y reparación.',
  '/dashboard/physical-counts': 'Auditorías de inventario físico.',
  '/dashboard/tool-loans': 'Control de herramientas prestadas.',
  '/dashboard/warranty-claims': 'Reclamos de garantía de equipos.',
  '/dashboard/calendar': 'Vista unificada de movimientos y visitas.',
  '/dashboard/technicians': 'Personal técnico de campo.',
  '/dashboard/crews': 'Equipos de trabajo en campo.',
  '/dashboard/vehicles': 'Flota vehicular asignada.',
  '/dashboard/projects': 'Proyectos de instalación en curso.',
  '/dashboard/clients': 'Clientes registrados.',
  '/dashboard/alerts': 'Notificaciones automáticas del sistema.',
  '/dashboard/reports': 'Reportes exportables del inventario.',
  '/dashboard/kpis': 'Métricas clave del negocio.',
  '/dashboard/bulk-import': 'Importa artículos por Excel o manualmente.',
  '/dashboard/database': 'Vista completa de la base de datos.',
  '/dashboard/users': 'Cuentas y roles del sistema.',
  '/dashboard/permissions': 'Matriz de permisos por rol.',
  '/dashboard/audit': 'Registro de auditoría del sistema.',
};

const ICON_TONE_CLASSES = [
  'bg-primary-50 text-primary-600',
  'bg-emerald-50 text-emerald-600',
  'bg-amber-50 text-amber-600',
  'bg-violet-50 text-violet-600',
  'bg-rose-50 text-rose-600',
];

export default function HomePage() {
  const role = useAuthStore((state) => state.user?.role);
  const permissions = useAuthStore((state) => state.permissions);
  const name = useAuthStore((state) => state.user?.name);

  const bypassPermissions = isSuperAdmin(role);

  function isVisible(module?: PermissionModule, adminOnly?: boolean): boolean {
    if (bypassPermissions) return true;
    if (adminOnly) return isAdminRole(role);
    return module ? (permissions ? !!permissions[module]?.view : true) : true;
  }

  // Same sections, same order as the sidebar's NAV_GROUPS — the '/dashboard'
  // (Inicio) entry is dropped since that's this page itself, not a card.
  const sections = NAV_GROUPS.map((group) => ({
    title: group.title,
    cards: group.items.filter((item) => item.href !== '/dashboard' && isVisible(item.module, item.adminOnly)),
  })).filter((section) => section.cards.length > 0);

  let cardIndex = 0;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Hola, {name?.split(' ')[0] ?? ''} 👋</h1>
        <p className="text-sm text-gray-500">Elige un módulo para empezar a trabajar.</p>
      </div>

      {sections.map((section) => (
        <div key={section.title ?? 'general'} className="flex flex-col gap-3">
          {section.title && (
            <h2 className="text-xs font-semibold uppercase tracking-wide text-gray-500">{section.title}</h2>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {section.cards.map(({ href, label, icon: Icon }) => {
              const tone = ICON_TONE_CLASSES[cardIndex % ICON_TONE_CLASSES.length];
              cardIndex += 1;
              return (
                <Link key={href} href={href}>
                  <Card className="flex h-full items-start gap-3 transition-all hover:-translate-y-0.5 hover:shadow-lg">
                    <div className={`rounded-lg p-2.5 ${tone}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{label}</p>
                      <p className="text-xs text-gray-500">{DESCRIPTIONS[href] ?? ''}</p>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
