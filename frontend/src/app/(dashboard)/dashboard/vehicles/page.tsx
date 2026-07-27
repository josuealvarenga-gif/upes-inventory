'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { Pencil, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { extractErrorMessage } from '@/lib/api/client';
import { techniciansApi } from '@/lib/api/technicians';
import { vehiclesApi, type VehiclePayload } from '@/lib/api/vehicles';
import { useDebounce } from '@/hooks/useDebounce';
import type { PaginationMeta, Technician, Vehicle } from '@/types';

const EMPTY_FORM: VehiclePayload = { plate: '', brand: '', model: '', assigned_technician_id: '', is_active: true };

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [isLoading, setIsLoading] = useState(true);
  const [technicians, setTechnicians] = useState<Technician[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);
  const [form, setForm] = useState<VehiclePayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    techniciansApi.list({ per_page: 100 }).then((res) => setTechnicians(res.data));
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await vehiclesApi.list({ page, search: debouncedSearch || undefined });
      setVehicles(response.data);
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

  function openCreateModal() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEditModal(vehicle: Vehicle) {
    setEditing(vehicle);
    setForm({
      plate: vehicle.plate,
      brand: vehicle.brand ?? '',
      model: vehicle.model ?? '',
      assigned_technician_id: vehicle.assigned_technician_id ?? '',
      is_active: vehicle.is_active,
    });
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    const payload = { ...form, assigned_technician_id: form.assigned_technician_id || null };

    try {
      if (editing) {
        await vehiclesApi.update(editing.id, payload);
        toast.success('Vehículo actualizado correctamente.');
      } else {
        await vehiclesApi.create(payload);
        toast.success('Vehículo creado correctamente.');
      }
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
        <h1 className="text-2xl font-bold text-gray-900">Vehículos</h1>
        <div className="flex gap-2">
          <Input
            placeholder="Buscar placa..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Nuevo
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : vehicles.length === 0 ? (
          <EmptyState message="No hay vehículos registrados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Placa</th>
                  <th className="px-4 py-3 font-medium">Marca / modelo</th>
                  <th className="px-4 py-3 font-medium">Técnico asignado</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Inventario</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((vehicle) => (
                  <tr key={vehicle.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{vehicle.plate}</td>
                    <td className="px-4 py-3 text-gray-500">{[vehicle.brand, vehicle.model].filter(Boolean).join(' ') || '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{vehicle.assigned_technician?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={vehicle.is_active ? 'green' : 'gray'}>{vehicle.is_active ? 'Activo' : 'Inactivo'}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {vehicle.holder_id ? (
                        <Link href={`/dashboard/inventory-holders/${vehicle.holder_id}`} className="text-primary-600 hover:underline">
                          Ver inventario
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openEditModal(vehicle)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                        aria-label="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && <Pagination meta={meta} onPageChange={setPage} />}
      </div>

      <Modal open={modalOpen} title={editing ? 'Editar vehículo' : 'Nuevo vehículo'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Placa" required value={form.plate} onChange={(e) => setForm((prev) => ({ ...prev, plate: e.target.value }))} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label="Marca" value={form.brand ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, brand: e.target.value }))} />
            <Input label="Modelo" value={form.model ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, model: e.target.value }))} />
          </div>
          <Select
            label="Técnico asignado"
            value={form.assigned_technician_id ?? ''}
            onChange={(e) => setForm((prev) => ({ ...prev, assigned_technician_id: e.target.value }))}
          >
            <option value="">Sin asignar</option>
            {technicians.map((technician) => (
              <option key={technician.id} value={technician.id}>
                {technician.name}
              </option>
            ))}
          </Select>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
            />
            Activo
          </label>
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
