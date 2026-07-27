'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CheckCircle2, Eye, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { AttachmentUploader } from '@/components/inventory/AttachmentUploader';
import { extractErrorMessage } from '@/lib/api/client';
import { inventoryHoldersApi } from '@/lib/api/inventoryHolders';
import { itemsApi } from '@/lib/api/items';
import { physicalCountsApi, type PhysicalCountPayload } from '@/lib/api/physicalCounts';
import { formatDate } from '@/lib/utils';
import type { InventoryHolder, Item, PhysicalCount, PhysicalCountStatus } from '@/types';

const STATUS_TONE: Record<PhysicalCountStatus, 'blue' | 'green'> = { en_proceso: 'blue', completado: 'green' };

interface CountLine {
  item_id: string;
  expected_quantity: number;
  counted_quantity: number;
}

export default function PhysicalCountsPage() {
  const [counts, setCounts] = useState<PhysicalCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [items, setItems] = useState<Item[]>([]);
  const [holders, setHolders] = useState<InventoryHolder[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [countType, setCountType] = useState('general');
  const [holderId, setHolderId] = useState('');
  const [lines, setLines] = useState<CountLine[]>([{ item_id: '', expected_quantity: 0, counted_quantity: 0 }]);
  const [isSaving, setIsSaving] = useState(false);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [detail, setDetail] = useState<PhysicalCount | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  useEffect(() => {
    itemsApi.list({ per_page: 100 }).then((res) => setItems(res.data));
    inventoryHoldersApi.list().then(setHolders);
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await physicalCountsApi.list({});
      setCounts(response.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openCreateModal() {
    setCountType('general');
    setHolderId('');
    setLines([{ item_id: '', expected_quantity: 0, counted_quantity: 0 }]);
    setModalOpen(true);
  }

  function selectItem(index: number, itemId: string) {
    const item = items.find((i) => i.id === itemId);
    setLines((prev) =>
      prev.map((line, i) => (i === index ? { ...line, item_id: itemId, expected_quantity: item?.quantity ?? 0 } : line))
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    const payload: PhysicalCountPayload = {
      count_type: countType,
      holder_id: holderId || null,
      items: lines.filter((line) => line.item_id),
    };

    try {
      await physicalCountsApi.create(payload);
      toast.success('Conteo registrado correctamente.');
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function openDetail(count: PhysicalCount) {
    setIsLoadingDetail(true);
    try {
      const full = await physicalCountsApi.get(count.id);
      setDetail(full);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoadingDetail(false);
    }
  }

  async function handleComplete(count: PhysicalCount) {
    if (!confirm('¿Completar este conteo? Se generarán ajustes automáticos donde haya diferencias.')) return;
    setCompletingId(count.id);

    try {
      await physicalCountsApi.complete(count.id);
      toast.success('Conteo completado y ajustes aplicados.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setCompletingId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Conteos físicos</h1>
          <p className="text-sm text-gray-500">Compara existencias en sistema vs. lo contado; genera ajustes automáticos.</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Nuevo conteo
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : counts.length === 0 ? (
          <EmptyState message="No hay conteos registrados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Código</th>
                  <th className="px-4 py-3 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Ubicación</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Iniciado</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {counts.map((count) => (
                  <tr key={count.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{count.code}</td>
                    <td className="px-4 py-3 text-gray-500">{count.count_type}</td>
                    <td className="px-4 py-3 text-gray-500">—</td>
                    <td className="px-4 py-3">
                      <Badge tone={STATUS_TONE[count.status]}>{count.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(count.started_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openDetail(count)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                          aria-label="Ver detalle"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {count.status === 'en_proceso' && (
                          <button
                            onClick={() => handleComplete(count)}
                            disabled={completingId === count.id}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-green-600"
                            aria-label="Completar"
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
      </div>

      <Modal open={modalOpen} title="Nuevo conteo físico" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1">
          <Select label="Tipo de conteo" value={countType} onChange={(e) => setCountType(e.target.value)}>
            <option value="general">General</option>
            <option value="parcial">Parcial</option>
            <option value="ciclico">Cíclico</option>
          </Select>
          <Select label="Ubicación (opcional)" value={holderId} onChange={(e) => setHolderId(e.target.value)}>
            <option value="">Sin especificar</option>
            {holders.map((holder) => (
              <option key={holder.id} value={holder.id}>
                {holder.name}
              </option>
            ))}
          </Select>

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-gray-700">Artículos contados</p>
            {lines.map((line, index) => (
              <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Select value={line.item_id} onChange={(e) => selectItem(index, e.target.value)}>
                  <option value="">Artículo...</option>
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
                <Input value={line.expected_quantity} disabled placeholder="Esperado (sistema)" />
                <Input
                  type="number"
                  min={0}
                  placeholder="Contado"
                  value={line.counted_quantity}
                  onChange={(e) =>
                    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, counted_quantity: Number(e.target.value) } : l)))
                  }
                />
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setLines((prev) => [...prev, { item_id: '', expected_quantity: 0, counted_quantity: 0 }])}
            >
              <Plus className="h-4 w-4" />
              Agregar artículo
            </Button>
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

      <Modal open={!!detail || isLoadingDetail} title={`Detalle — ${detail?.code ?? ''}`} onClose={() => setDetail(null)}>
        {isLoadingDetail || !detail ? (
          <Spinner />
        ) : (
          <div className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1">
            {(detail.items ?? []).map((line) => {
              const difference = line.counted_quantity - line.expected_quantity;

              return (
                <div key={line.id} className="rounded-lg border border-gray-100 p-3">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-800">{line.item?.name ?? '—'}</span>
                    <span className="text-gray-500">
                      Esperado {line.expected_quantity} · Contado {line.counted_quantity}
                    </span>
                    {difference !== 0 && (
                      <Badge tone={difference > 0 ? 'green' : 'red'}>
                        {difference > 0 ? `+${difference}` : difference}
                      </Badge>
                    )}
                  </div>
                  {difference !== 0 && (
                    <AttachmentUploader
                      attachableType="physical_count_item"
                      attachableId={line.id}
                      label="Foto de evidencia de la diferencia"
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}
