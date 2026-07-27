'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { extractErrorMessage } from '@/lib/api/client';
import { inventoryHoldersApi } from '@/lib/api/inventoryHolders';
import { formatCurrency } from '@/lib/utils';
import type { InventoryHolder, ItemLot, ItemSerial } from '@/types';

export default function InventoryHolderDetailPage() {
  const params = useParams<{ id: string }>();
  const [holder, setHolder] = useState<InventoryHolder | null>(null);
  const [serials, setSerials] = useState<ItemSerial[]>([]);
  const [lots, setLots] = useState<ItemLot[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    inventoryHoldersApi
      .get(params.id)
      .then((data) => {
        setHolder(data.holder);
        setSerials(data.serials);
        setLots(data.lots);
      })
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, [params.id]);

  if (isLoading) return <Spinner />;
  if (!holder) return <EmptyState message="No se encontró la ubicación de inventario." />;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{holder.name}</h1>
        <p className="text-sm text-gray-500">{holder.holder_type_label} — inventario actualmente asignado</p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <h2 className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-700">Equipos (por número de serie)</h2>
        {serials.length === 0 ? (
          <EmptyState message="Sin equipos asignados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Serie</th>
                  <th className="px-4 py-3 font-medium">Equipo</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {serials.map((serial) => (
                  <tr key={serial.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{serial.serial_number}</td>
                    <td className="px-4 py-3 text-gray-600">{serial.item?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone="blue">{serial.status_label}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <h2 className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-700">Materiales (por lote)</h2>
        {lots.length === 0 ? (
          <EmptyState message="Sin materiales asignados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Lote</th>
                  <th className="px-4 py-3 font-medium">Material</th>
                  <th className="px-4 py-3 font-medium text-right">Cantidad</th>
                  <th className="px-4 py-3 font-medium text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {lots.map((lot) => (
                  <tr key={lot.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{lot.lot_code}</td>
                    <td className="px-4 py-3 text-gray-600">{lot.item?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-right text-gray-800">
                      {lot.quantity} {lot.item?.unit}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-500">{formatCurrency(lot.total_cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
