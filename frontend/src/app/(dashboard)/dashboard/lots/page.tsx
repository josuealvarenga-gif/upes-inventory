'use client';

import { useEffect, useState } from 'react';
import { QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { LabelModal } from '@/components/inventory/LabelModal';
import { extractErrorMessage } from '@/lib/api/client';
import { itemsApi } from '@/lib/api/items';
import { itemLotsApi } from '@/lib/api/itemLots';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Item, ItemLot, PaginationMeta } from '@/types';

export default function LotsPage() {
  const [lots, setLots] = useState<ItemLot[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [itemId, setItemId] = useState('');
  const debouncedSearch = useDebounce(search);
  const [isLoading, setIsLoading] = useState(true);
  const [items, setItems] = useState<Item[]>([]);
  const [labelTarget, setLabelTarget] = useState<ItemLot | null>(null);

  useEffect(() => {
    itemsApi.list({ per_page: 100, type: 'material' }).then((res) => setItems(res.data));
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await itemLotsApi.list({ page, search: debouncedSearch || undefined, item_id: itemId || undefined });
      setLots(response.data);
      setMeta(response.meta);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debouncedSearch, itemId]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Lotes</h1>
        <p className="text-sm text-gray-500">Materiales controlados por lote, con su ubicación y costo.</p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <Input
          label="Buscar lote"
          placeholder="Código de lote..."
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
        <Select
          label="Material"
          value={itemId}
          onChange={(e) => {
            setPage(1);
            setItemId(e.target.value);
          }}
        >
          <option value="">Todos</option>
          {items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : lots.length === 0 ? (
          <EmptyState message="No hay lotes registrados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Lote</th>
                  <th className="px-4 py-3 font-medium">Material</th>
                  <th className="px-4 py-3 font-medium text-right">Cantidad</th>
                  <th className="px-4 py-3 font-medium text-right">Costo total</th>
                  <th className="px-4 py-3 font-medium">Ubicación actual</th>
                  <th className="px-4 py-3 font-medium">Vence</th>
                  <th className="px-4 py-3 font-medium text-right">Etiqueta</th>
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
                    <td className="px-4 py-3 text-gray-500">{lot.current_holder?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{lot.expires_at ? formatDate(lot.expires_at) : '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setLabelTarget(lot)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                        aria-label="Generar QR / código de barras"
                      >
                        <QrCode className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && <Pagination meta={meta} onPageChange={setPage} />}
      </div>

      {labelTarget && (
        <LabelModal
          open
          kind="lot"
          id={labelTarget.id}
          code={labelTarget.lot_code}
          onClose={() => setLabelTarget(null)}
        />
      )}
    </div>
  );
}
