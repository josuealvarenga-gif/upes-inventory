'use client';

import { useEffect, useState } from 'react';
import { History, Printer, QrCode, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { LabelModal } from '@/components/inventory/LabelModal';
import { extractErrorMessage } from '@/lib/api/client';
import { itemsApi } from '@/lib/api/items';
import { itemSerialsApi } from '@/lib/api/itemSerials';
import { labelsApi } from '@/lib/api/labels';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDate } from '@/lib/utils';
import type { Item, ItemSerial, PaginationMeta, SerialStatus, StockMovement, Transfer } from '@/types';

const STATUS_OPTIONS: { value: SerialStatus; label: string }[] = [
  { value: 'en_bodega', label: 'En bodega' },
  { value: 'asignado', label: 'Asignado' },
  { value: 'instalado', label: 'Instalado' },
  { value: 'en_reparacion', label: 'En reparación' },
  { value: 'baja', label: 'Baja' },
];

const STATUS_TONE: Record<SerialStatus, 'gray' | 'blue' | 'green' | 'yellow' | 'red'> = {
  en_bodega: 'gray',
  asignado: 'blue',
  instalado: 'green',
  en_reparacion: 'yellow',
  baja: 'red',
};

export default function SerialsPage() {
  const [serials, setSerials] = useState<ItemSerial[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [itemId, setItemId] = useState('');
  const debouncedSearch = useDebounce(search);
  const [isLoading, setIsLoading] = useState(true);
  const [items, setItems] = useState<Item[]>([]);

  const [trace, setTrace] = useState<{ serial: ItemSerial; movements: StockMovement[]; transfers: Transfer[] } | null>(null);
  const [traceOpen, setTraceOpen] = useState(false);
  const [isLoadingTrace, setIsLoadingTrace] = useState(false);

  const [labelTarget, setLabelTarget] = useState<ItemSerial | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isPrintingBatch, setIsPrintingBatch] = useState(false);

  useEffect(() => {
    itemsApi.list({ per_page: 100, type: 'equipo' }).then((res) => setItems(res.data));
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await itemSerialsApi.list({
        page,
        search: debouncedSearch || undefined,
        status: status || undefined,
        item_id: itemId || undefined,
      });
      setSerials(response.data);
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
  }, [page, debouncedSearch, status, itemId]);

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleSelectAll() {
    setSelectedIds((prev) => (prev.size === serials.length ? new Set() : new Set(serials.map((s) => s.id))));
  }

  async function printBatch() {
    const targets = serials.filter((s) => selectedIds.has(s.id));
    if (targets.length === 0) return;

    setIsPrintingBatch(true);
    try {
      const labels = await labelsApi.batch(targets.map((s) => ({ type: 'serial', id: s.id, format: 'qrcode' })));
      const win = window.open('', '_blank');
      if (!win) return;

      const cards = labels
        .map((label) => {
          const serial = targets.find((s) => s.id === label.id);
          return `
            <div style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px;border:1px solid #ddd;border-radius:8px;break-inside:avoid;">
              <img src="${label.data_uri}" style="width:140px;height:140px;" />
              <p style="font-size:12px;color:#333;margin:0;font-family:monospace;">${serial?.serial_number ?? ''}</p>
            </div>`;
        })
        .join('');

      win.document.write(`
        <!doctype html>
        <html>
          <head><title>Etiquetas por lote</title></head>
          <body style="margin:0;padding:24px;font-family:sans-serif;">
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:16px;">
              ${cards}
            </div>
          </body>
        </html>
      `);
      win.document.close();
      win.onload = () => win.print();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsPrintingBatch(false);
    }
  }

  async function openTrace(serial: ItemSerial) {
    setTraceOpen(true);
    setIsLoadingTrace(true);
    try {
      const data = await itemSerialsApi.traceability(serial.id);
      setTrace(data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoadingTrace(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Números de serie</h1>
          <p className="text-sm text-gray-500">Equipos serializados: estado, ubicación actual y trazabilidad completa.</p>
        </div>
        {selectedIds.size > 0 && (
          <Button variant="secondary" onClick={printBatch} isLoading={isPrintingBatch}>
            <Printer className="h-4 w-4" />
            Imprimir QR seleccionados ({selectedIds.size})
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <Input
          label="Buscar serie"
          placeholder="Número de serie..."
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
        <Select
          label="Estado"
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
        >
          <option value="">Todos</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select
          label="Equipo"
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
        ) : serials.length === 0 ? (
          <EmptyState message="No hay números de serie registrados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="w-8 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={serials.length > 0 && selectedIds.size === serials.length}
                      onChange={toggleSelectAll}
                      aria-label="Seleccionar todos"
                    />
                  </th>
                  <th className="px-4 py-3 font-medium">Serie</th>
                  <th className="px-4 py-3 font-medium">Equipo</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Ubicación actual</th>
                  <th className="px-4 py-3 font-medium">Garantía vence</th>
                  <th className="px-4 py-3 font-medium text-right">Trazabilidad</th>
                </tr>
              </thead>
              <tbody>
                {serials.map((serial) => (
                  <tr key={serial.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(serial.id)}
                        onChange={() => toggleSelect(serial.id)}
                        aria-label={`Seleccionar ${serial.serial_number}`}
                      />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{serial.serial_number}</td>
                    <td className="px-4 py-3 text-gray-600">{serial.item?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={STATUS_TONE[serial.status]}>{serial.status_label}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {serial.client?.name ?? serial.current_holder?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {serial.warranty_expires_at ? formatDate(serial.warranty_expires_at) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => setLabelTarget(serial)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                          aria-label="Generar QR / código de barras"
                        >
                          <QrCode className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => openTrace(serial)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                          aria-label="Ver trazabilidad"
                        >
                          <History className="h-4 w-4" />
                        </button>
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

      {labelTarget && (
        <LabelModal
          open
          kind="serial"
          id={labelTarget.id}
          code={labelTarget.serial_number}
          onClose={() => setLabelTarget(null)}
        />
      )}

      <Modal
        open={traceOpen}
        title={trace ? `Trazabilidad — ${trace.serial.serial_number}` : 'Trazabilidad'}
        onClose={() => setTraceOpen(false)}
      >
        {isLoadingTrace || !trace ? (
          <Spinner />
        ) : (
          <div className="flex max-h-[60vh] flex-col gap-4 overflow-y-auto">
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Movimientos</h3>
              {trace.movements.length === 0 ? (
                <p className="text-sm text-gray-400">Sin movimientos registrados.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {trace.movements.map((movement) => (
                    <li key={movement.id} className="rounded-lg border border-gray-100 px-3 py-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-800">{movement.type_label}</span>
                        <span className="text-xs text-gray-400">{formatDate(movement.created_at)}</span>
                      </div>
                      {movement.subtype_label && <p className="text-xs text-gray-500">{movement.subtype_label}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Transferencias</h3>
              {trace.transfers.length === 0 ? (
                <p className="text-sm text-gray-400">Sin transferencias registradas.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {trace.transfers.map((transfer) => (
                    <li key={transfer.id} className="rounded-lg border border-gray-100 px-3 py-2 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-700">
                          {transfer.from_holder?.name ?? '—'} <Search className="mx-1 inline h-3 w-3" /> {transfer.to_holder?.name ?? '—'}
                        </span>
                        <span className="text-xs text-gray-400">{formatDate(transfer.transferred_at)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
