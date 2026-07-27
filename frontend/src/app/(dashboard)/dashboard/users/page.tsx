'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Pencil, Plus, ShieldCheck, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CameraCaptureModal } from '@/components/ui/CameraCaptureModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { crewsApi } from '@/lib/api/crews';
import { extractErrorMessage } from '@/lib/api/client';
import { usersApi, type UserPayload } from '@/lib/api/users';
import { isSuperAdmin } from '@/lib/roles';
import { useDebounce } from '@/hooks/useDebounce';
import { useAuthStore } from '@/store/authStore';
import type { Crew, OperationalRole, PaginationMeta, Role, User } from '@/types';

const ALL_ROLE_OPTIONS: { value: Role; label: string }[] = [
  { value: 'super_admin', label: 'Super Administrador' },
  { value: 'admin', label: 'Administrador' },
  { value: 'editor', label: 'Editor' },
  { value: 'bodeguero', label: 'Bodeguero' },
  { value: 'viewer', label: 'Visualizador' },
];

const ROLE_BADGE_TONE: Record<Role, 'purple' | 'indigo' | 'yellow' | 'teal' | 'gray'> = {
  super_admin: 'purple',
  admin: 'indigo',
  editor: 'yellow',
  bodeguero: 'teal',
  viewer: 'gray',
};

// Independent of the permission role above — marks a user as the person
// behind a technician record, which Crews/Vehicles already key off of. Only
// tecnico/miembro_cuadrilla/conductor require picking a crew; bodeguero has
// no specialized module of its own, so it carries no extra field.
const OPERATIONAL_ROLE_OPTIONS: { value: '' | OperationalRole; label: string }[] = [
  { value: '', label: 'Ninguno' },
  { value: 'tecnico', label: 'Técnico' },
  { value: 'miembro_cuadrilla', label: 'Miembro de cuadrilla' },
  { value: 'conductor', label: 'Conductor' },
  { value: 'bodeguero', label: 'Bodeguero' },
];

const CREW_ASSIGNABLE_ROLES: OperationalRole[] = ['tecnico', 'miembro_cuadrilla'];

const EMPTY_FORM: UserPayload = {
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
  role: 'viewer',
  operational_role: null,
  crew_id: null,
};

export default function UsersPage() {
  const router = useRouter();
  const currentUser = useAuthStore((state) => state.user);
  const permissions = useAuthStore((state) => state.permissions);
  const canView = permissions ? permissions.users.view : true;

  const [users, setUsers] = useState<User[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [isLoading, setIsLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<UserPayload>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [crews, setCrews] = useState<Crew[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [editCameraOpen, setEditCameraOpen] = useState(false);
  // For the create flow only: the user doesn't exist yet, so the photo is
  // held locally and uploaded right after usersApi.create() succeeds —
  // no separate "edit" trip needed.
  const [newUserPhotoFile, setNewUserPhotoFile] = useState<File | null>(null);
  const newUserFileInputRef = useRef<HTMLInputElement>(null);
  const [newUserCameraOpen, setNewUserCameraOpen] = useState(false);

  // Only a super_admin can grant/keep the super_admin role — everyone else
  // never even sees it as an option, mirroring the backend's own restriction.
  const roleOptions = isSuperAdmin(currentUser?.role)
    ? ALL_ROLE_OPTIONS
    : ALL_ROLE_OPTIONS.filter((opt) => opt.value !== 'super_admin');

  const showCrewField = CREW_ASSIGNABLE_ROLES.includes(form.operational_role as OperationalRole);

  useEffect(() => {
    crewsApi.list({ per_page: 100 }).then((res) => setCrews(res.data)).catch(() => setCrews([]));
  }, []);

  useEffect(() => {
    if (permissions && !canView) {
      router.replace('/dashboard');
    }
  }, [permissions, canView, router]);

  async function load() {
    setIsLoading(true);
    try {
      const response = await usersApi.list({ page, search: debouncedSearch || undefined });
      setUsers(response.data);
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
    setPhotoPreview(null);
    setNewUserPhotoFile(null);
    setModalOpen(true);
  }

  function validatePhotoFile(file: File): boolean {
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      toast.error('La foto debe ser JPG o PNG.');
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('La foto no puede pesar más de 5 MB.');
      return false;
    }
    return true;
  }

  function handleNewUserPhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !validatePhotoFile(file)) return;

    setNewUserPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function discardNewUserPhoto() {
    setNewUserPhotoFile(null);
    setPhotoPreview(null);
    if (newUserFileInputRef.current) newUserFileInputRef.current.value = '';
  }

  function handleNewUserPhotoCaptured(file: File) {
    setNewUserPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function openEditModal(user: User) {
    setEditing(user);
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone ?? '',
      password: '',
      password_confirmation: '',
      role: user.role,
      operational_role: user.operational_role ?? null,
      crew_id: user.crew_id ?? null,
    });
    setPhotoPreview(null);
    setModalOpen(true);
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !editing) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      toast.error('La foto debe ser JPG o PNG.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('La foto no puede pesar más de 5 MB.');
      return;
    }

    setPhotoPreview(URL.createObjectURL(file));
    void uploadPhoto(editing.id, file);
  }

  async function uploadPhoto(userId: string, file: File) {
    setIsUploadingPhoto(true);
    try {
      const updated = await usersApi.uploadPhoto(userId, file);
      setEditing(updated);
      toast.success('Foto de perfil actualizada.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  function handleEditPhotoCaptured(file: File) {
    if (!editing) return;
    setPhotoPreview(URL.createObjectURL(file));
    void uploadPhoto(editing.id, file);
  }

  async function handleRemovePhoto() {
    if (!editing) return;
    setIsUploadingPhoto(true);
    try {
      const updated = await usersApi.removePhoto(editing.id);
      setEditing(updated);
      setPhotoPreview(null);
      toast.success('Foto de perfil eliminada.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    try {
      if (editing) {
        const payload: UserPayload = { ...form };
        if (!payload.password) {
          delete payload.password;
          delete payload.password_confirmation;
        }
        await usersApi.update(editing.id, payload);
        toast.success('Usuario actualizado correctamente.');
      } else {
        const created = await usersApi.create(form);
        if (newUserPhotoFile) {
          await usersApi.uploadPhoto(created.id, newUserPhotoFile);
        }
        toast.success('Usuario creado correctamente.');
      }

      setModalOpen(false);
      setNewUserPhotoFile(null);
      setPhotoPreview(null);
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(user: User) {
    if (!confirm(`¿Eliminar al usuario "${user.name}"? Esta acción no se puede deshacer.`)) return;

    try {
      await usersApi.remove(user.id);
      toast.success('Usuario eliminado correctamente.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  if (permissions && !canView) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
        <div className="flex gap-2">
          <Input
            placeholder="Buscar por nombre o email..."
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
        ) : users.length === 0 ? (
          <EmptyState message="No hay usuarios registrados." />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-500">
                    <th className="px-4 py-3 font-medium">Nombre</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Teléfono</th>
                    <th className="px-4 py-3 font-medium">Rol</th>
                    <th className="px-4 py-3 font-medium">Sub-rol operativo</th>
                    <th className="px-4 py-3 font-medium text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} photoUrl={user.profile_photo_url} role={user.role} size="sm" />
                          <span className="font-medium text-gray-800">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{user.email}</td>
                      <td className="px-4 py-3 text-gray-500">{user.phone ?? '—'}</td>
                      <td className="px-4 py-3">
                        <Badge tone={ROLE_BADGE_TONE[user.role]}>{user.role_label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{user.operational_role_label ?? '—'}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => router.push(`/dashboard/users/${user.id}`)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                            aria-label="Permisos"
                            title="Permisos individuales"
                          >
                            <ShieldCheck className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(user)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                            aria-label="Editar"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(user)}
                            disabled={user.id === currentUser?.id}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Eliminar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col divide-y divide-gray-100 md:hidden">
              {users.map((user) => (
                <div key={user.id} className="flex flex-col gap-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar name={user.name} photoUrl={user.profile_photo_url} role={user.role} size="sm" />
                      <div>
                        <p className="font-medium text-gray-800">{user.name}</p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <Badge tone={ROLE_BADGE_TONE[user.role]}>{user.role_label}</Badge>
                  </div>
                  <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                    <span className="text-gray-400">Teléfono</span>
                    <span className="text-gray-600">{user.phone ?? '—'}</span>
                    <span className="text-gray-400">Sub-rol</span>
                    <span className="text-gray-600">{user.operational_role_label ?? '—'}</span>
                  </div>
                  <div className="flex justify-end gap-1 border-t border-gray-50 pt-2">
                    <button
                      onClick={() => router.push(`/dashboard/users/${user.id}`)}
                      className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                      aria-label="Permisos"
                      title="Permisos individuales"
                    >
                      <ShieldCheck className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => openEditModal(user)}
                      className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(user)}
                      disabled={user.id === currentUser?.id}
                      className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {meta && <Pagination meta={meta} onPageChange={setPage} />}
      </div>

      <Modal open={modalOpen} title={editing ? 'Editar usuario' : 'Nuevo usuario'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {editing && (
            <div className="flex items-center gap-3">
              <Avatar name={editing.name} photoUrl={photoPreview ?? editing.profile_photo_url} role={editing.role} size="md" />
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="secondary" size="sm" isLoading={isUploadingPhoto} onClick={() => photoInputRef.current?.click()}>
                  <Upload className="h-3.5 w-3.5" />
                  {editing.profile_photo_url ? 'Cambiar foto' : 'Subir foto'}
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={() => setEditCameraOpen(true)} disabled={isUploadingPhoto}>
                  <Camera className="h-3.5 w-3.5" />
                  Tomar foto
                </Button>
                {editing.profile_photo_url && (
                  <Button type="button" variant="danger" size="sm" onClick={handleRemovePhoto} disabled={isUploadingPhoto}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={handlePhotoChange}
              />
              <CameraCaptureModal
                open={editCameraOpen}
                onClose={() => setEditCameraOpen(false)}
                onCapture={handleEditPhotoCaptured}
              />
            </div>
          )}
          {!editing && (
            <div className="flex items-center gap-3">
              <Avatar name={form.name || '?'} photoUrl={photoPreview} role={form.role} size="md" />
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => newUserFileInputRef.current?.click()}>
                  <Upload className="h-3.5 w-3.5" />
                  Subir foto
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={() => setNewUserCameraOpen(true)}>
                  <Camera className="h-3.5 w-3.5" />
                  Tomar foto
                </Button>
                {newUserPhotoFile && (
                  <Button type="button" variant="ghost" size="sm" onClick={discardNewUserPhoto}>
                    <X className="h-3.5 w-3.5" />
                    Descartar
                  </Button>
                )}
              </div>
              <input
                ref={newUserFileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={handleNewUserPhotoChange}
              />
              <CameraCaptureModal
                open={newUserCameraOpen}
                onClose={() => setNewUserCameraOpen(false)}
                onCapture={handleNewUserPhotoCaptured}
              />
            </div>
          )}
          <Input
            label="Nombre"
            required
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />
          <Input
            label="Email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          />
          <Input
            label="Teléfono"
            type="tel"
            required
            pattern="[0-9+ \-]{7,20}"
            title="Solo números, espacios, + o - (7 a 20 caracteres)"
            placeholder="7000-0000"
            value={form.phone}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
          />
          <Select
            label="Rol"
            required
            value={form.role}
            onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value as Role }))}
          >
            {roleOptions.map((role) => (
              <option key={role.value} value={role.value}>
                {role.label}
              </option>
            ))}
          </Select>
          <Select
            label="Sub-rol operativo"
            value={form.operational_role ?? ''}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                operational_role: (e.target.value || null) as UserPayload['operational_role'],
                crew_id: CREW_ASSIGNABLE_ROLES.includes(e.target.value as OperationalRole) ? prev.crew_id : null,
              }))
            }
          >
            {OPERATIONAL_ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
          {showCrewField && (
            <Select
              label="Cuadrilla"
              value={form.crew_id ?? ''}
              onChange={(e) => setForm((prev) => ({ ...prev, crew_id: e.target.value || null }))}
            >
              <option value="">Sin asignar</option>
              {crews.map((crew) => (
                <option key={crew.id} value={crew.id}>
                  {crew.name}
                </option>
              ))}
            </Select>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label={editing ? 'Nueva contraseña (opcional)' : 'Contraseña'}
              type="password"
              required={!editing}
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            />
            <Input
              label="Confirmar contraseña"
              type="password"
              required={!editing || !!form.password}
              value={form.password_confirmation}
              onChange={(e) => setForm((prev) => ({ ...prev, password_confirmation: e.target.value }))}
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
    </div>
  );
}
