'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { extractErrorMessage } from '@/lib/api/client';
import { technicianVisitsApi } from '@/lib/api/technicianVisits';
import { formatDateKey } from '@/lib/calendar/dateUtils';
import type { Client, Technician, VisitType } from '@/types';

const VISIT_TYPE_OPTIONS: { value: VisitType; label: string }[] = [
  { value: 'instalacion', label: 'Instalación' },
  { value: 'reparacion', label: 'Reparación' },
  { value: 'mantenimiento', label: 'Mantenimiento' },
  { value: 'otro', label: 'Otro' },
];

interface FormState {
  technician_id: string;
  client_id: string;
  address: string;
  visit_type: VisitType;
  date: string;
  time: string;
  notes: string;
}

function buildEmptyForm(date: Date | null): FormState {
  return {
    technician_id: '',
    client_id: '',
    address: '',
    visit_type: 'instalacion',
    date: date ? formatDateKey(date) : '',
    time: '09:00',
    notes: '',
  };
}

interface ScheduleVisitModalProps {
  date: Date | null;
  technicians: Technician[];
  clients: Client[];
  onClose: () => void;
  onCreated: () => void;
}

export function ScheduleVisitModal({ date, technicians, clients, onClose, onCreated }: ScheduleVisitModalProps) {
  const [form, setForm] = useState<FormState>(buildEmptyForm(date));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setForm(buildEmptyForm(date));
  }, [date]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.date) {
      toast.error('Selecciona una fecha para la visita.');
      return;
    }

    setIsSaving(true);
    try {
      const scheduled_at = `${form.date} ${form.time || '00:00'}:00`;
      await technicianVisitsApi.create({
        technician_id: form.technician_id || null,
        client_id: form.client_id || null,
        address: form.address || null,
        visit_type: form.visit_type,
        scheduled_at,
        notes: form.notes || null,
      });
      toast.success('Visita agendada correctamente.');
      onCreated();
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal open={!!date} title="Agendar visita" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Select
          label="Técnico"
          value={form.technician_id}
          onChange={(e) => setForm((prev) => ({ ...prev, technician_id: e.target.value }))}
        >
          <option value="">Sin asignar</option>
          {technicians.map((technician) => (
            <option key={technician.id} value={technician.id}>
              {technician.name}
            </option>
          ))}
        </Select>

        <Select label="Cliente" value={form.client_id} onChange={(e) => setForm((prev) => ({ ...prev, client_id: e.target.value }))}>
          <option value="">Sin cliente</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.name}
            </option>
          ))}
        </Select>

        <Input
          label="Dirección"
          value={form.address}
          onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
        />

        <Select
          label="Tipo de visita"
          value={form.visit_type}
          onChange={(e) => setForm((prev) => ({ ...prev, visit_type: e.target.value as VisitType }))}
        >
          {VISIT_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Fecha"
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
          />
          <Input
            label="Hora"
            type="time"
            required
            value={form.time}
            onChange={(e) => setForm((prev) => ({ ...prev, time: e.target.value }))}
          />
        </div>

        <Textarea
          label="Notas"
          value={form.notes}
          onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
        />

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isSaving}>
            Guardar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
