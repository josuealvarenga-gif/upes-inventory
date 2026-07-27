'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bell,
  Boxes,
  ClipboardCheck,
  MapPin,
  Package,
  ShieldAlert,
  Tags,
  Truck,
  Warehouse,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { dashboardApi } from '@/lib/api/dashboard';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { DashboardSummary } from '@/types';

const MOVEMENT_TONE = {
  in: 'green',
  out: 'red',
  adjustment: 'yellow',
} as const;

export default function DashboardSummaryPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .summary()
      .then(setSummary)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Spinner />;
  if (!summary) return <EmptyState message="No fue posible cargar el resumen." />;

  const cards = [
    { label: 'Artículos', value: summary.total_items, icon: Boxes },
    { label: 'Categorías', value: summary.total_categories, icon: Tags },
    { label: 'Ubicaciones', value: summary.total_locations, icon: MapPin },
    { label: 'Proveedores', value: summary.total_suppliers, icon: Truck },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Resumen general</h1>
        <p className="text-sm text-gray-500">Estado actual del inventario institucional.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="flex items-center gap-4">
            <div className="rounded-lg bg-primary-50 p-3 text-primary-600">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="flex items-center gap-4">
          <div className="rounded-lg bg-yellow-50 p-3 text-yellow-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-gray-900">{summary.low_stock_count}</p>
            <p className="text-sm text-gray-500">Artículos con stock bajo</p>
          </div>
        </Card>

        <Card className="flex items-center gap-4">
          <div className="rounded-lg bg-green-50 p-3 text-green-600">
            <Warehouse className="h-5 w-5" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-gray-900">{formatCurrency(summary.inventory_value)}</p>
            <p className="text-sm text-gray-500">Valor total del inventario</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/dashboard/alerts">
          <Card className="flex items-center gap-4 transition-shadow hover:shadow-md">
            <div className="rounded-lg bg-red-50 p-3 text-red-600">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">{summary.active_alerts_count ?? 0}</p>
              <p className="text-sm text-gray-500">Alertas activas</p>
            </div>
          </Card>
        </Link>

        <Link href="/dashboard/purchase-orders">
          <Card className="flex items-center gap-4 transition-shadow hover:shadow-md">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">{summary.pending_purchase_orders_count ?? 0}</p>
              <p className="text-sm text-gray-500">Órdenes de compra pendientes</p>
            </div>
          </Card>
        </Link>

        <Link href="/dashboard/warranty-claims">
          <Card className="flex items-center gap-4 transition-shadow hover:shadow-md">
            <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">{summary.warranties_expiring_count ?? 0}</p>
              <p className="text-sm text-gray-500">Garantías por vencer (30 días)</p>
            </div>
          </Card>
        </Link>

        <Link href="/dashboard/physical-counts">
          <Card className="flex items-center gap-4 transition-shadow hover:shadow-md">
            <div className="rounded-lg bg-orange-50 p-3 text-orange-600">
              <ClipboardCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-semibold text-gray-900">{summary.pending_count_differences ?? 0}</p>
              <p className="text-sm text-gray-500">Diferencias de conteo pendientes</p>
            </div>
          </Card>
        </Link>
      </div>

      <Card>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Movimientos recientes</h2>

        {summary.recent_movements.length === 0 ? (
          <EmptyState message="Aún no se han registrado movimientos de stock." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="py-2 font-medium">Artículo</th>
                  <th className="py-2 font-medium">Tipo</th>
                  <th className="py-2 font-medium">Cantidad</th>
                  <th className="py-2 font-medium">Usuario</th>
                  <th className="py-2 font-medium">Fecha</th>
                </tr>
              </thead>
              <tbody>
                {summary.recent_movements.map((movement) => (
                  <tr key={movement.id} className="border-b border-gray-50">
                    <td className="py-2.5 text-gray-800">{movement.item?.name ?? '—'}</td>
                    <td className="py-2.5">
                      <Badge tone={MOVEMENT_TONE[movement.type]}>{movement.type_label}</Badge>
                    </td>
                    <td className="py-2.5 text-gray-800">
                      {movement.previous_quantity} → {movement.new_quantity}
                    </td>
                    <td className="py-2.5 text-gray-500">{movement.user?.name ?? '—'}</td>
                    <td className="py-2.5 text-gray-500">{formatDate(movement.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
