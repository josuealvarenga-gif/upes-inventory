'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { CornerUpLeft, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { extractErrorMessage } from '@/lib/api/client';
import { itemsApi } from '@/lib/api/items';
import { techniciansApi } from '@/lib/api/technicians';
import { toolLoansApi, type ToolLoanPayload } from '@/lib/api/toolLoans';
import { formatDate } from '@/lib/utils';
import type { Item, Technician, ToolLoan, ToolLoanStatus } from '@/types';

const EMPTY_FORM: ToolLoanPayload = { item_id: '', technician_id: '', expected_return_at: '' };

const STATUS_TONE: Record<ToolLoanStatus, 'blue' | 'green' | 'red'> = {
  prestado: 'blue',
  devuelto: 'green',
  vencido: 'red',
};

export default function ToolLoansPage() {
  const [loans, setLoans] = useState<ToolLoan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [items, setItems] = useState<Item[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ToolLoanPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    itemsApi.list({ per_page: 100, type: 'herramienta' }).then((res) => setItems(res.data));
    techniciansApi.list({ per_page: 100 }).then((res) => setTechnicians(res.data));
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await toolLoansApi.list({});
      setLoans(response.data);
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
      await toolLoansApi.create(form);
      toast.success('Préstamo registrado correctamente.');
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleReturn(loan: ToolLoan) {
    try {
      await toolLoansApi.returnLoan(loan.id);
      toast.success('Herramienta marcada como devuelta.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-bold text-gray-900">Préstamo de herramientas</h1>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Nuevo préstamo
        </Button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : loans.length === 0 ? (
          <EmptyState message="No hay préstamos registrados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Herramienta</th>
                  <th className="px-4 py-3 font-medium">Técnico</th>
                  <th className="px-4 py-3 font-medium">Prestado</th>
                  <th className="px-4 py-3 font-medium">Devolución esperada</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => (
                  <tr key={loan.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-medium text-gray-800">{loan.item?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-600">{loan.technician?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(loan.loaned_at)}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(loan.expected_return_at)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={STATUS_TONE[loan.status]}>{loan.status_label ?? loan.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {loan.status !== 'devuelto' && (
                        <button
                          onClick={() => handleReturn(loan)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                          aria-label="Registrar devolución"
                        >
                          <CornerUpLeft className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} title="Nuevo préstamo" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Select label="Herramienta" required value={form.item_id} onChange={(e) => setForm((prev) => ({ ...prev, item_id: e.target.value }))}>
            <option value="">Selecciona...</option>
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select
            label="Técnico"
            required
            value={form.technician_id}
            onChange={(e) => setForm((prev) => ({ ...prev, technician_id: e.target.value }))}
          >
            <option value="">Selecciona...</option>
            {technicians.map((technician) => (
              <option key={technician.id} value={technician.id}>
                {technician.name}
              </option>
            ))}
          </Select>
          <Input
            label="Devolución esperada"
            type="date"
            required
            value={form.expected_return_at}
            onChange={(e) => setForm((prev) => ({ ...prev, expected_return_at: e.target.value }))}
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
