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
import { clientsApi } from '@/lib/api/clients';
import { extractErrorMessage } from '@/lib/api/client';
import { projectsApi, type ProjectPayload } from '@/lib/api/projects';
import { useDebounce } from '@/hooks/useDebounce';
import type { Client, PaginationMeta, Project } from '@/types';

const EMPTY_FORM: ProjectPayload = { name: '', client_id: '', zone: '', start_date: '', status: 'activo' };

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [isLoading, setIsLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [form, setForm] = useState<ProjectPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    clientsApi.list({ per_page: 100 }).then((res) => setClients(res.data));
  }, []);

  async function load() {
    setIsLoading(true);
    try {
      const response = await projectsApi.list({ page, search: debouncedSearch || undefined });
      setProjects(response.data);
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

  function openEditModal(project: Project) {
    setEditing(project);
    setForm({
      name: project.name,
      client_id: project.client_id ?? '',
      zone: project.zone ?? '',
      start_date: project.start_date ?? '',
      status: project.status,
    });
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    const payload = { ...form, client_id: form.client_id || null };

    try {
      if (editing) {
        await projectsApi.update(editing.id, payload);
        toast.success('Proyecto actualizado correctamente.');
      } else {
        await projectsApi.create(payload);
        toast.success('Proyecto creado correctamente.');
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
        <h1 className="text-2xl font-bold text-gray-900">Proyectos</h1>
        <div className="flex gap-2">
          <Input
            placeholder="Buscar proyecto..."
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
        ) : projects.length === 0 ? (
          <EmptyState message="No hay proyectos registrados." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="px-4 py-3 font-medium">Nombre</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Zona</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Inventario</th>
                  <th className="px-4 py-3 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => (
                  <tr key={project.id} className="border-b border-gray-50 last:border-0">
                    <td className="px-4 py-3 font-medium text-gray-800">{project.name}</td>
                    <td className="px-4 py-3 text-gray-500">{project.client?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-gray-500">{project.zone || '—'}</td>
                    <td className="px-4 py-3">
                      <Badge tone={project.status === 'activo' ? 'green' : 'gray'}>{project.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {project.holder_id ? (
                        <Link href={`/dashboard/inventory-holders/${project.holder_id}`} className="text-primary-600 hover:underline">
                          Ver inventario
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => openEditModal(project)}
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

      <Modal open={modalOpen} title={editing ? 'Editar proyecto' : 'Nuevo proyecto'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Nombre" required value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
          <Select label="Cliente" value={form.client_id ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, client_id: e.target.value }))}>
            <option value="">Sin cliente</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </Select>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input label="Zona" value={form.zone ?? ''} onChange={(e) => setForm((prev) => ({ ...prev, zone: e.target.value }))} />
            <Input
              label="Fecha de inicio"
              type="date"
              value={form.start_date ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, start_date: e.target.value }))}
            />
          </div>
          <Select label="Estado" value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}>
            <option value="activo">Activo</option>
            <option value="finalizado">Finalizado</option>
            <option value="pausado">Pausado</option>
          </Select>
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
