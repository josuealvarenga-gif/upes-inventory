'use client';

import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { alertsApi } from '@/lib/api/alerts';
import { extractErrorMessage } from '@/lib/api/client';
import { formatDate } from '@/lib/utils';
import type { Alert, AlertType } from '@/types';

const TYPE_TONE: Record<AlertType, 'yellow' | 'red' | 'blue' | 'purple' | 'gray'> = {
  stock_bajo: 'yellow',
  garantia_por_vencer: 'purple',
  diferencia_conteo: 'red',
  prestamo_vencido: 'red',
  sin_movimiento: 'gray',
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('unread');
  const [isLoading, setIsLoading] = useState(true);

  async function load() {
    setIsLoading(true);
    try {
      const response = await alertsApi.list({ is_read: filter === 'unread' ? false : undefined, per_page: 50 });
      setAlerts(response.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleMarkRead(alert: Alert) {
    try {
      await alertsApi.markAsRead(alert.id);
      setAlerts((prev) => prev.filter((a) => a.id !== alert.id || filter === 'all'));
      toast.success('Alerta marcada como leída.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Alertas</h1>
          <p className="text-sm text-gray-500">Stock bajo, garantías por vencer, diferencias de conteo, préstamos vencidos, sin movimiento.</p>
        </div>
        <Select value={filter} onChange={(e) => setFilter(e.target.value as 'all' | 'unread')}>
          <option value="unread">No leídas</option>
          <option value="all">Todas</option>
        </Select>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : alerts.length === 0 ? (
          <EmptyState message="No hay alertas." />
        ) : (
          <ul className="divide-y divide-gray-50">
            {alerts.map((alert) => (
              <li key={alert.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-3">
                  <Badge tone={TYPE_TONE[alert.type]}>{alert.type_label ?? alert.type}</Badge>
                  <div>
                    <p className="text-sm text-gray-800">{alert.message}</p>
                    <p className="text-xs text-gray-400">{formatDate(alert.created_at)}</p>
                  </div>
                </div>
                {!alert.is_read && (
                  <button
                    onClick={() => handleMarkRead(alert)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-green-600"
                    aria-label="Marcar como leída"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
