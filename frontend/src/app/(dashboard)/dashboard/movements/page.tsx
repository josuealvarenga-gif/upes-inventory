'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { Textarea } from '@/components/ui/Textarea';
import { AttachmentModalButton } from '@/components/inventory/AttachmentModalButton';
import { extractErrorMessage } from '@/lib/api/client';
import { itemsApi } from '@/lib/api/items';
import { stockMovementsApi, type StockMovementPayload } from '@/lib/api/stockMovements';
import { formatDate } from '@/lib/utils';
import type { Item, MovementType, PaginationMeta, StockMovement } from '@/types';

const MOVEMENT_TONE: Record<MovementType, 'green' | 'red' | 'yellow'> = {
  in: 'green',
  out: 'red',
  adjustment: 'yellow',
};

const EMPTY_FORM: StockMovementPayload = { item_id: '', type: 'in', quantity: 1, note: '' };

export default function MovementsPage() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<StockMovementPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    itemsApi.list({ per_page: 100 }).then((res) => setItems(res.data));
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await stockMovementsApi.list({ page });
      setMovements(response.data);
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
  }, [page]);

  function openCreateModal() {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    try {
      await stockMovementsApi.create(form);
      toast.success('Movimiento registrado correctamente.');
      setModalOpen(false);
      setPage(1);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Movimientos de stock</h1>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Registrar movimiento
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : movements.length === 0 ? (
          <EmptyState message="Aún no se han registrado movimientos de stock." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Artículo</th>
                  <th className="px-4 py-3 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Cantidad</th>
                  <th className="px-4 py-3 font-medium">Stock resultante</th>
                  <th className="px-4 py-3 font-medium">Nota</th>
                  <th className="px-4 py-3 font-medium">Usuario</th>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium text-right">Documento</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((movement) => (
                  <tr key={movement.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-medium text-gray-800">{movement.item?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={MOVEMENT_TONE[movement.type]}>{movement.type_label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-800">{movement.quantity}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {movement.previous_quantity} → {movement.new_quantity}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{movement.note || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{movement.user?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(movement.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <AttachmentModalButton
                        attachableType="stock_movement"
                        attachableId={movement.id}
                        title={`Documentos — ${movement.item?.name ?? 'movimiento'}`}
                        label={movement.type === 'out' ? 'Vale de salida / respaldo' : 'Factura / respaldo de entrada'}
                        required={movement.type === 'out'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && <Pagination meta={meta} onPageChange={setPage} />}
      </div>

      <Modal open={modalOpen} title="Registrar movimiento de stock" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Select
            label="Artículo"
            required
            value={form.item_id}
            onChange={(e) => setForm((prev) => ({ ...prev, item_id: e.target.value }))}
          >
            <option value="">Selecciona un artículo...</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.sku}) · stock: {item.quantity}
              </option>
            ))}
          </Select>

          <Select
            label="Tipo de movimiento"
            required
            value={form.type}
            onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value as MovementType }))}
          >
            <option value="in">Entrada</option>
            <option value="out">Salida</option>
            <option value="adjustment">Ajuste (cantidad absoluta)</option>
          </Select>

          <Input
            label="Cantidad"
            type="number"
            min={0}
            required
            value={form.quantity}
            onChange={(e) => setForm((prev) => ({ ...prev, quantity: Number(e.target.value) }))}
          />

          <Textarea
            label="Nota (opcional)"
            value={form.note ?? ''}
            onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
          />

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Guardar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
