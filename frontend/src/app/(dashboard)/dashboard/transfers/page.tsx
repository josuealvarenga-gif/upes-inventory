'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { AttachmentModalButton } from '@/components/inventory/AttachmentModalButton';
import { extractErrorMessage } from '@/lib/api/client';
import { inventoryHoldersApi } from '@/lib/api/inventoryHolders';
import { itemLotsApi } from '@/lib/api/itemLots';
import { itemsApi } from '@/lib/api/items';
import { itemSerialsApi } from '@/lib/api/itemSerials';
import { transfersApi, type TransferPayload } from '@/lib/api/transfers';
import { formatDate } from '@/lib/utils';
import type { InventoryHolder, Item, ItemLot, ItemSerial, PaginationMeta, Transfer } from '@/types';

const EMPTY_FORM: TransferPayload = {
  item_id: '',
  from_holder_id: '',
  to_holder_id: '',
  serial_id: '',
  lot_id: '',
  quantity: undefined,
};

export default function TransfersPage() {
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const [items, setItems] = useState<Item[]>([]);
  const [holders, setHolders] = useState<InventoryHolder[]>([]);
  const [serials, setSerials] = useState<ItemSerial[]>([]);
  const [lots, setLots] = useState<ItemLot[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<TransferPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const selectedItem = items.find((item) => item.id === form.item_id) ?? null;

  useEffect(() => {
    itemsApi.list({ per_page: 100 }).then((res) => setItems(res.data.filter((item) => item.type === 'equipo' || item.type === 'material')));
    inventoryHoldersApi.list().then(setHolders);
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await transfersApi.list({ page });
      setTransfers(response.data);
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

  useEffect(() => {
    if (!form.item_id || !form.from_holder_id || !selectedItem) {
      setSerials([]);
      setLots([]);
      return;
    }

    if (selectedItem.type === 'equipo') {
      itemSerialsApi.list({ item_id: form.item_id, current_holder_id: form.from_holder_id, per_page: 100 }).then((res) => setSerials(res.data));
      setLots([]);
    } else if (selectedItem.type === 'material') {
      itemLotsApi.list({ item_id: form.item_id, current_holder_id: form.from_holder_id, per_page: 100 }).then((res) => setLots(res.data));
      setSerials([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.item_id, form.from_holder_id]);

  function openCreateModal() {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    try {
      await transfersApi.create({
        item_id: form.item_id,
        from_holder_id: form.from_holder_id,
        to_holder_id: form.to_holder_id,
        serial_id: form.serial_id || null,
        lot_id: form.lot_id || null,
        quantity: form.quantity || null,
      });
      toast.success('Transferencia registrada correctamente.');
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transferencias</h1>
          <p className="text-sm text-gray-500">
            Movimiento de inventario entre bodega central, bodega regional, vehículo, técnico y cliente.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Nueva transferencia
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : transfers.length === 0 ? (
          <EmptyState message="No hay transferencias registradas." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Artículo</th>
                  <th className="px-4 py-3 font-medium">Ruta</th>
                  <th className="px-4 py-3 font-medium">Referencia</th>
                  <th className="px-4 py-3 font-medium">Usuario</th>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium text-right">Documento</th>
                </tr>
              </thead>
              <tbody>
                {transfers.map((transfer) => (
                  <tr key={transfer.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-medium text-gray-800">{transfer.item?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <span>{transfer.from_holder?.name ?? '—'}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-gray-300" />
                        <span>{transfer.to_holder?.name ?? '—'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {transfer.serial?.serial_number ?? transfer.lot?.lot_code ?? (transfer.quantity ?? '—')}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{transfer.user?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(transfer.transferred_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <AttachmentModalButton
                        attachableType="transfer"
                        attachableId={transfer.id}
                        title={`Documentos — transferencia de ${transfer.item?.name ?? ''}`}
                        label="Guía de transferencia / foto de entrega"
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

      <Modal open={modalOpen} title="Nueva transferencia" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Select
            label="Artículo"
            required
            value={form.item_id}
            onChange={(e) => setForm((prev) => ({ ...prev, item_id: e.target.value, serial_id: '', lot_id: '' }))}
          >
            <option value="">Selecciona...</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.type_label})
              </option>
            ))}
          </Select>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              label="Origen"
              required
              value={form.from_holder_id}
              onChange={(e) => setForm((prev) => ({ ...prev, from_holder_id: e.target.value, serial_id: '', lot_id: '' }))}
            >
              <option value="">Selecciona...</option>
              {holders.map((holder) => (
                <option key={holder.id} value={holder.id}>
                  {holder.name} ({holder.holder_type_label})
                </option>
              ))}
            </Select>
            <Select
              label="Destino"
              required
              value={form.to_holder_id}
              onChange={(e) => setForm((prev) => ({ ...prev, to_holder_id: e.target.value }))}
            >
              <option value="">Selecciona...</option>
              {holders
                .filter((holder) => holder.id !== form.from_holder_id)
                .map((holder) => (
                  <option key={holder.id} value={holder.id}>
                    {holder.name} ({holder.holder_type_label})
                  </option>
                ))}
            </Select>
          </div>

          {selectedItem?.type === 'equipo' && (
            <Select
              label="Número de serie"
              required
              value={form.serial_id ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, serial_id: e.target.value }))}
            >
              <option value="">Selecciona...</option>
              {serials.map((serial) => (
                <option key={serial.id} value={serial.id}>
                  {serial.serial_number}
                </option>
              ))}
            </Select>
          )}

          {selectedItem?.type === 'material' && (
            <>
              <Select
                label="Lote"
                required
                value={form.lot_id ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, lot_id: e.target.value }))}
              >
                <option value="">Selecciona...</option>
                {lots.map((lot) => (
                  <option key={lot.id} value={lot.id}>
                    {lot.lot_code} — {lot.quantity} {selectedItem.unit} disponibles
                  </option>
                ))}
              </Select>
              <Input
                label="Cantidad a transferir (vacío = todo el lote)"
                type="number"
                min={0}
                step="0.01"
                value={form.quantity ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value ? Number(e.target.value) : undefined }))}
              />
            </>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Transferir
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
