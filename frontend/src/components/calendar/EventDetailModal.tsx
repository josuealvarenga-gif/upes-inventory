'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { extractErrorMessage } from '@/lib/api/client';
import { technicianVisitsApi } from '@/lib/api/technicianVisits';
import { formatDate, formatCurrency } from '@/lib/utils';
import type {
  CalendarDevolucionDetail,
  CalendarEntradaProveedorDetail,
  CalendarEvent,
  CalendarSalidaInventarioDetail,
  CalendarTransferenciaDetail,
  CalendarVisitaTecnicoDetail,
  TechnicianVisitStatus,
} from '@/types';

const STATUS_OPTIONS: { value: TechnicianVisitStatus; label: string }[] = [
  { value: 'programada', label: 'Programada' },
  { value: 'completada', label: 'Completada' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'cancelada', label: 'Cancelada' },
];

interface DetailRowProps {
  label: string;
  value: string;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-gray-50 py-2 last:border-0 sm:flex-row sm:justify-between">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <span className="text-sm text-gray-800 sm:text-right">{value}</span>
    </div>
  );
}

interface EventDetailModalProps {
  event: CalendarEvent | null;
  onClose: () => void;
  onVisitUpdated: () => void;
}

export function EventDetailModal({ event, onClose, onVisitUpdated }: EventDetailModalProps) {
  const [status, setStatus] = useState<TechnicianVisitStatus>('programada');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (event?.type === 'visita_tecnico') {
      setStatus((event.detail as CalendarVisitaTecnicoDetail).status);
    }
  }, [event]);

  if (!event) return null;

  async function handleSaveStatus() {
    if (!event) return;
    setIsSaving(true);
    try {
      await technicianVisitsApi.update(event.reference.id, { status });
      toast.success('Estado de la visita actualizado.');
      onVisitUpdated();
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  function renderDetail() {
    switch (event!.type) {
      case 'entrada_proveedor': {
        const d = event!.detail as CalendarEntradaProveedorDetail;
        return (
          <>
            <DetailRow label="Artículo" value={d.item ?? '—'} />
            <DetailRow label="Cantidad" value={d.quantity != null ? String(d.quantity) : '—'} />
            <DetailRow label="Proveedor" value={d.supplier ?? '—'} />
            <DetailRow label="Precio unitario" value={d.unit_price != null ? formatCurrency(d.unit_price) : '—'} />
            <DetailRow label="Subtipo" value={d.subtype_label ?? '—'} />
            <DetailRow label="N.º de factura" value={d.invoice_number ?? '—'} />
            <DetailRow label="Nota" value={d.note ?? '—'} />
          </>
        );
      }
      case 'salida_inventario': {
        const d = event!.detail as CalendarSalidaInventarioDetail;
        return (
          <>
            <DetailRow label="Artículo" value={d.item ?? '—'} />
            <DetailRow label="Cantidad" value={d.quantity != null ? String(d.quantity) : '—'} />
            <DetailRow label="Cuadrilla" value={d.crew ?? '—'} />
            <DetailRow label="Técnico" value={d.technician ?? '—'} />
            <DetailRow label="Proyecto" value={d.project ?? '—'} />
            <DetailRow label="Cliente" value={d.client ?? '—'} />
            <DetailRow label="Subtipo" value={d.subtype_label ?? '—'} />
            <DetailRow label="Nota" value={d.note ?? '—'} />
          </>
        );
      }
      case 'transferencia': {
        const d = event!.detail as CalendarTransferenciaDetail;
        return (
          <>
            <DetailRow label="Artículo" value={d.item ?? '—'} />
            <DetailRow label="Cantidad" value={d.quantity != null ? String(d.quantity) : '—'} />
            <DetailRow label="Desde" value={d.from_holder ?? '—'} />
            <DetailRow label="Hacia" value={d.to_holder ?? '—'} />
            <DetailRow label="Estado" value={d.status_label ?? '—'} />
          </>
        );
      }
      case 'devolucion': {
        const d = event!.detail as CalendarDevolucionDetail;
        return (
          <>
            <DetailRow label="Artículo" value={d.item ?? '—'} />
            <DetailRow label="Cantidad" value={d.quantity != null ? String(d.quantity) : '—'} />
            <DetailRow label="Origen" value={d.source ?? '—'} />
            <DetailRow label="Nota" value={d.note ?? '—'} />
          </>
        );
      }
      case 'visita_tecnico': {
        const d = event!.detail as CalendarVisitaTecnicoDetail;
        return (
          <>
            <DetailRow label="Técnico" value={d.technician ?? '—'} />
            <DetailRow label="Cliente" value={d.client ?? '—'} />
            <DetailRow label="Dirección" value={d.address ?? '—'} />
            <DetailRow label="Tipo de visita" value={d.visit_type_label ?? '—'} />
            <DetailRow label="Orden de trabajo" value={d.work_order_number ?? '—'} />
            <DetailRow label="Notas" value={d.notes ?? '—'} />
          </>
        );
      }
      default:
        return null;
    }
  }

  return (
    <Modal open={!!event} title={event.title} onClose={onClose}>
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Badge tone="gray">{formatDate(event.date)}</Badge>
        </div>

        <div className="flex flex-col">{renderDetail()}</div>

        {event.reference.module === 'stock_movement' && (
          <Link href="/dashboard/movements" className="text-sm font-medium text-primary-600 hover:underline">
            Ver registro completo
          </Link>
        )}
        {event.reference.module === 'transfer' && (
          <Link href="/dashboard/transfers" className="text-sm font-medium text-primary-600 hover:underline">
            Ver registro completo
          </Link>
        )}

        {event.reference.module === 'technician_visit' && (
          <div className="mt-2 flex flex-col gap-2 border-t border-gray-100 pt-3">
            <Select
              label="Estado de la visita"
              value={status}
              onChange={(e) => setStatus(e.target.value as TechnicianVisitStatus)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <div className="flex justify-end">
              <Button size="sm" onClick={handleSaveStatus} isLoading={isSaving}>
                Guardar
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
