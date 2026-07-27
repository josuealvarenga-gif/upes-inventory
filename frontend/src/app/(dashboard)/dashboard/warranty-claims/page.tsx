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
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { extractErrorMessage } from '@/lib/api/client';
import { itemSerialsApi } from '@/lib/api/itemSerials';
import { warrantyClaimsApi, type WarrantyClaimPayload } from '@/lib/api/warrantyClaims';
import { formatDate } from '@/lib/utils';
import type { ItemSerial, WarrantyClaim, WarrantyClaimStatus } from '@/types';

const EMPTY_FORM: WarrantyClaimPayload = { item_serial_id: '', reported_at: '', notes: '' };

const STATUS_TONE: Record<WarrantyClaimStatus, 'blue' | 'green' | 'yellow' | 'red'> = {
  en_proceso: 'blue',
  reemplazado: 'green',
  reparado: 'green',
  rechazado: 'red',
};

export default function WarrantyClaimsPage() {
  const [claims, setClaims] = useState<WarrantyClaim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [serials, setSerials] = useState<ItemSerial[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<WarrantyClaimPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    itemSerialsApi.list({ per_page: 100 }).then((res) => setSerials(res.data));
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await warrantyClaimsApi.list({ per_page: 50 });
      setClaims(response.data);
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
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    try {
      await warrantyClaimsApi.create(form);
      toast.success('Caso de garantía registrado.');
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleResolve(claim: WarrantyClaim, status: 'reemplazado' | 'reparado' | 'rechazado') {
    try {
      await warrantyClaimsApi.resolve(claim.id, { status });
      toast.success('Caso de garantía actualizado.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-bold text-gray-900">Garantías (RMA)</h1>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Reportar caso
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : claims.length === 0 ? (
          <EmptyState message="No hay casos de garantía registrados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Reportado</th>
                  <th className="px-4 py-3 font-medium">Notas</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {claims.map((claim) => (
                  <tr key={claim.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 text-gray-500">{formatDate(claim.reported_at)}</td>
                    <td className="px-4 py-3 text-gray-600">{claim.notes || '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={STATUS_TONE[claim.status]}>{claim.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {claim.status === 'en_proceso' && (
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="secondary" onClick={() => handleResolve(claim, 'reparado')}>
                            Reparado
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => handleResolve(claim, 'rechazado')}>
                            Rechazar
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title="Reportar caso de garantía" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Select
            label="Número de serie"
            required
            value={form.item_serial_id}
            onChange={(e) => setForm((prev) => ({ ...prev, item_serial_id: e.target.value }))}
          >
            <option value="">Selecciona...</option>
            {serials.map((serial) => (
              <option key={serial.id} value={serial.id}>
                {serial.serial_number} — {serial.item?.name}
              </option>
            ))}
          </Select>
          <Input
            label="Fecha de reporte"
            type="date"
            required
            value={form.reported_at}
            onChange={(e) => setForm((prev) => ({ ...prev, reported_at: e.target.value }))}
          />
          <Input label="Notas" value={form.notes ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))} />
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
