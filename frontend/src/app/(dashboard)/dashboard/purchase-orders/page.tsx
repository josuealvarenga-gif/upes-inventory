'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Package, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { AttachmentModalButton } from '@/components/inventory/AttachmentModalButton';
import { extractErrorMessage } from '@/lib/api/client';
import { itemsApi } from '@/lib/api/items';
import { purchaseOrdersApi, type PurchaseOrderPayload } from '@/lib/api/purchaseOrders';
import { suppliersApi } from '@/lib/api/suppliers';
import { formatDate } from '@/lib/utils';
import type { Item, PurchaseOrder, PurchaseOrderStatus, Supplier } from '@/types';

const STATUS_TONE: Record<PurchaseOrderStatus, 'gray' | 'blue' | 'yellow' | 'green' | 'red'> = {
  borrador: 'gray',
  enviada: 'blue',
  recibida_parcial: 'yellow',
  recibida_completa: 'green',
  cancelada: 'red',
};

interface OrderLine {
  item_id: string;
  quantity_ordered: number;
  unit_price: number;
}

export default function PurchaseOrdersPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [items, setItems] = useState<Item[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [number, setNumber] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [expectedAt, setExpectedAt] = useState('');
  const [lines, setLines] = useState<OrderLine[]>([{ item_id: '', quantity_ordered: 1, unit_price: 0 }]);
  const [isSaving, setIsSaving] = useState(false);

  const [receiving, setReceiving] = useState<PurchaseOrder | null>(null);
  const [receiveQuantities, setReceiveQuantities] = useState<Record<string, number>>({});
  const [isReceiving, setIsReceiving] = useState(false);

  useEffect(() => {
    suppliersApi.list({ per_page: 100 }).then((res) => setSuppliers(res.data));
    itemsApi.list({ per_page: 100 }).then((res) => setItems(res.data));
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await purchaseOrdersApi.list({ per_page: 50 });
      setOrders(response.data);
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
    setNumber('');
    setSupplierId('');
    setExpectedAt('');
    setLines([{ item_id: '', quantity_ordered: 1, unit_price: 0 }]);
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    const payload: PurchaseOrderPayload = {
      number,
      supplier_id: supplierId,
      expected_at: expectedAt || null,
      items: lines.filter((line) => line.item_id && line.quantity_ordered > 0),
    };

    try {
      await purchaseOrdersApi.create(payload);
      toast.success('Orden de compra creada correctamente.');
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  function openReceiveModal(order: PurchaseOrder) {
    setReceiving(order);
    const defaults: Record<string, number> = {};
    order.items?.forEach((line) => {
      defaults[line.id] = line.quantity_ordered - line.quantity_received;
    });
    setReceiveQuantities(defaults);
  }

  async function handleReceive() {
    if (!receiving) return;
    setIsReceiving(true);

    try {
      const items = Object.entries(receiveQuantities)
        .filter(([, quantity]) => quantity > 0)
        .map(([purchase_order_item_id, quantity_received]) => ({ purchase_order_item_id, quantity_received }));

      await purchaseOrdersApi.receive(receiving.id, { items });
      toast.success('Recepción registrada; el inventario ya fue actualizado.');
      setReceiving(null);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsReceiving(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Órdenes de compra</h1>
          <p className="text-sm text-gray-500">Al recibir, se genera automáticamente la entrada de inventario.</p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Nueva orden
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : orders.length === 0 ? (
          <EmptyState message="No hay órdenes de compra registradas." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Número</th>
                  <th className="px-4 py-3 font-medium">Proveedor</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Esperada</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{order.number}</td>
                    <td className="px-4 py-3 text-gray-600">{order.supplier?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={STATUS_TONE[order.status]}>{order.status_label ?? order.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{order.expected_at ? formatDate(order.expected_at) : '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <AttachmentModalButton
                          attachableType="purchase_order"
                          attachableId={order.id}
                          title={`Documentos — orden ${order.number}`}
                          label="Orden de compra / factura del proveedor"
                        />
                        {order.status !== 'recibida_completa' && order.status !== 'cancelada' && (
                          <button
                            onClick={() => openReceiveModal(order)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                            aria-label="Recibir"
                          >
                            <Package className="h-4 w-4" />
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

      <Modal open={modalOpen} title="Nueva orden de compra" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1">
          <Input label="Número" required value={number} onChange={(e) => setNumber(e.target.value)} />
          <Select label="Proveedor" required value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
            <option value="">Selecciona...</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </Select>
          <Input label="Fecha esperada" type="date" value={expectedAt} onChange={(e) => setExpectedAt(e.target.value)} />

          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium text-gray-700">Artículos</p>
            {lines.map((line, index) => (
              <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Select
                  value={line.item_id}
                  onChange={(e) =>
                    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, item_id: e.target.value } : l)))
                  }
                >
                  <option value="">Artículo...</option>
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
                <Input
                  type="number"
                  min={1}
                  placeholder="Cantidad"
                  value={line.quantity_ordered}
                  onChange={(e) =>
                    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, quantity_ordered: Number(e.target.value) } : l)))
                  }
                />
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="Precio unitario"
                  value={line.unit_price}
                  onChange={(e) =>
                    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, unit_price: Number(e.target.value) } : l)))
                  }
                />
              </div>
            ))}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setLines((prev) => [...prev, { item_id: '', quantity_ordered: 1, unit_price: 0 }])}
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

      <Modal open={!!receiving} title={`Recibir orden ${receiving?.number ?? ''}`} onClose={() => setReceiving(null)}>
        <div className="flex flex-col gap-4">
          {receiving?.items?.map((line) => (
            <div key={line.id} className="flex items-center justify-between gap-3">
              <span className="text-sm text-gray-700">
                {line.item?.name} ({line.quantity_received}/{line.quantity_ordered} recibidos)
              </span>
              <Input
                type="number"
                min={0}
                className="w-28"
                value={receiveQuantities[line.id] ?? 0}
                onChange={(e) => setReceiveQuantities((prev) => ({ ...prev, [line.id]: Number(e.target.value) }))}
              />
            </div>
          ))}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => setReceiving(null)}>
              Cancelar
            </Button>
            <Button type="button" onClick={handleReceive} isLoading={isReceiving}>
              Confirmar recepción
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
