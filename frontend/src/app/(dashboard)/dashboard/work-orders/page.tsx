'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { AttachmentModalButton } from '@/components/inventory/AttachmentModalButton';
import { clientsApi } from '@/lib/api/clients';
import { extractErrorMessage } from '@/lib/api/client';
import { inventoryHoldersApi } from '@/lib/api/inventoryHolders';
import { itemsApi } from '@/lib/api/items';
import { workOrdersApi, type WorkOrderPayload } from '@/lib/api/workOrders';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDate } from '@/lib/utils';
import type { Client, InventoryHolder, Item, PaginationMeta, WorkOrder, WorkOrderStatus } from '@/types';

const EMPTY_FORM: WorkOrderPayload = { number: '', client_id: '', address: '', service_type: '', scheduled_date: '' };

const STATUS_TONE: Record<WorkOrderStatus, 'gray' | 'blue' | 'green' | 'red'> = {
  pendiente: 'gray',
  en_proceso: 'blue',
  completada: 'green',
  cancelada: 'red',
};

interface MaterialLine {
  item_id: string;
  quantity: number;
  holder_id: string;
}

export default function WorkOrdersPage() {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [isLoading, setIsLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [holders, setHolders] = useState<InventoryHolder[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<WorkOrderPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const [closing, setClosing] = useState<WorkOrder | null>(null);
  const [materials, setMaterials] = useState<MaterialLine[]>([{ item_id: '', quantity: 1, holder_id: '' }]);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    clientsApi.list({ per_page: 100 }).then((res) => setClients(res.data));
    itemsApi.list({ per_page: 100 }).then((res) => setItems(res.data));
    inventoryHoldersApi.list().then(setHolders);
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await workOrdersApi.list({ page, search: debouncedSearch || undefined });
      setWorkOrders(response.data);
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
  }, [page, debouncedSearch]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    try {
      await workOrdersApi.create({ ...form, client_id: form.client_id || null });
      toast.success('Orden de trabajo creada correctamente.');
      setModalOpen(false);
      setForm(EMPTY_FORM);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  function openCloseModal(workOrder: WorkOrder) {
    setClosing(workOrder);
    setMaterials([{ item_id: '', quantity: 1, holder_id: '' }]);
  }

  function updateMaterialLine(index: number, patch: Partial<MaterialLine>) {
    setMaterials((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  }

  async function handleClose() {
    if (!closing) return;
    setIsClosing(true);

    try {
      const validLines = materials.filter((line) => line.item_id && line.holder_id && line.quantity > 0);
      await workOrdersApi.close(closing.id, { materials_used: validLines });
      toast.success('Orden de trabajo cerrada y materiales descontados.');
      setClosing(null);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsClosing(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-bold text-gray-900">Órdenes de trabajo</h1>
        <div className="flex gap-2">
          <Input
            placeholder="Buscar número..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Nueva
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : workOrders.length === 0 ? (
          <EmptyState message="No hay órdenes de trabajo registradas." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Número</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Servicio</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {workOrders.map((workOrder) => (
                  <tr key={workOrder.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{workOrder.number}</td>
                    <td className="px-4 py-3 text-gray-600">{workOrder.client?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{workOrder.service_type || '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={STATUS_TONE[workOrder.status]}>{workOrder.status_label ?? workOrder.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {workOrder.scheduled_date ? formatDate(workOrder.scheduled_date) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <AttachmentModalButton
                          attachableType="work_order"
                          attachableId={workOrder.id}
                          title={`Documentos — orden ${workOrder.number}`}
                          label="Evidencia de instalación / orden firmada"
                        />
                        {workOrder.status !== 'completada' && workOrder.status !== 'cancelada' && (
                          <button
                            onClick={() => openCloseModal(workOrder)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-green-600"
                            aria-label="Cerrar orden"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && <Pagination meta={meta} onPageChange={setPage} />}
      </div>

      <Modal open={modalOpen} title="Nueva orden de trabajo" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Número" required value={form.number} onChange={(e) => setForm((prev) => ({ ...prev, number: e.target.value }))} />
          <Select label="Cliente" value={form.client_id ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, client_id: e.target.value }))}>
            <option value="">Sin cliente</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </Select>
          <Input label="Dirección" value={form.address ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Tipo de servicio"
              placeholder="Instalación, reparación..."
              value={form.service_type ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, service_type: e.target.value }))}
            />
            <Input
              label="Fecha programada"
              type="date"
              value={form.scheduled_date ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, scheduled_date: e.target.value }))}
            />
          </div>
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

      <Modal open={!!closing} title={`Cerrar orden ${closing?.number ?? ''}`} onClose={() => setClosing(null)}>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-gray-500">
            Registra los materiales/equipos usados en esta instalación para descontarlos automáticamente del inventario del técnico o
            vehículo correspondiente.
          </p>

          {materials.map((line, index) => (
            <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-3 rounded-lg border border-gray-100 p-2">
              <Select
                label="Artículo"
                value={line.item_id}
                onChange={(e) => updateMaterialLine(index, { item_id: e.target.value })}
              >
                <option value="">Selecciona...</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
              <Input
                label="Cantidad"
                type="number"
                min={1}
                value={line.quantity}
                onChange={(e) => updateMaterialLine(index, { quantity: Number(e.target.value) })}
              />
              <Select
                label="Desde"
                value={line.holder_id}
                onChange={(e) => updateMaterialLine(index, { holder_id: e.target.value })}
              >
                <option value="">Selecciona...</option>
                {holders.map((holder) => (
                  <option key={holder.id} value={holder.id}>
                    {holder.name}
                  </option>
                ))}
              </Select>
            </div>
          ))}

          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setMaterials((prev) => [...prev, { item_id: '', quantity: 1, holder_id: '' }])}
          >
            <Plus className="h-4 w-4" />
            Agregar material
          </Button>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setClosing(null)}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleClose} isLoading={isClosing}>
              Cerrar orden
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
