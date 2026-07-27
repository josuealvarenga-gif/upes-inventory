'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { PermissionMatrixEditor } from '@/components/permissions/PermissionMatrixEditor';
import { extractErrorMessage } from '@/lib/api/client';
import { usersApi } from '@/lib/api/users';
import { userPermissionsApi } from '@/lib/api/userPermissions';
import { isSuperAdmin } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import type { PermissionAction, PermissionMatrix, PermissionModule, Role, User } from '@/types';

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

export default function UserPermissionsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const currentUser = useAuthStore((state) => state.user);
  const permissions = useAuthStore((state) => state.permissions);
  const canEdit = permissions ? permissions.users.edit : true;

  // Only a super_admin can grant/keep the super_admin role on someone else —
  // mirrors the backend's UserService::assertCanAssignRole guard.
  const roleOptions = isSuperAdmin(currentUser?.role)
    ? ALL_ROLE_OPTIONS
    : ALL_ROLE_OPTIONS.filter((opt) => opt.value !== 'super_admin');

  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role>('viewer');
  const [matrix, setMatrix] = useState<PermissionMatrix | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (permissions && !canEdit) {
      router.replace('/dashboard/users');
    }
  }, [permissions, canEdit, router]);

  async function load() {
    setIsLoading(true);
    try {
      const [userData, permData] = await Promise.all([
        usersApi.get(params.id),
        userPermissionsApi.get(params.id),
      ]);
      setUser(userData);
      setRole(userData.role);
      setMatrix(permData.permissions);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  function toggle(module: PermissionModule, action: PermissionAction) {
    setMatrix((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        [module]: { ...prev[module], [action]: !prev[module][action] },
      };
    });
  }

  async function handleSave() {
    if (!user || !matrix) return;

    setIsSaving(true);
    try {
      if (role !== user.role) {
        await usersApi.update(user.id, { name: user.name, email: user.email, role });
      }

      const response = await userPermissionsApi.update(user.id, matrix);
      setMatrix(response.permissions);
      setUser((prev) => (prev ? { ...prev, role } : prev));
      toast.success('Cambios guardados. El usuario los verá la próxima vez que inicie sesión o recargue.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading || !user || !matrix) {
    return <Spinner />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard/users')} className="mb-2 -ml-2">
          <ArrowLeft className="h-4 w-4" />
          Volver a usuarios
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
        <p className="text-sm text-gray-500">
          {user.email} · {user.phone ?? 'Sin teléfono'}
        </p>
      </div>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="w-56">
            <Select label="Rol" value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {roleOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
          <Badge tone={ROLE_BADGE_TONE[role]} className="mb-0.5">
            Actual: {ALL_ROLE_OPTIONS.find((r) => r.value === user.role)?.label}
          </Badge>
        </div>
        <p className="max-w-md text-xs text-gray-500">
          Los accesos marcados abajo son específicos de este usuario. Si no tocas una casilla, ese módulo sigue
          heredando el permiso por defecto del rol seleccionado.
        </p>
      </Card>

      {isSuperAdmin(role) ? (
        <Card className="flex items-center gap-3 border-purple-200 bg-purple-50">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-700">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <p className="text-sm text-purple-800">
            Este rol tiene acceso completo a todo el sistema, sin excepción — no aplican overrides individuales por
            módulo.
          </p>
        </Card>
      ) : (
        <PermissionMatrixEditor matrix={matrix} onToggle={toggle} />
      )}

      <div className="sticky bottom-4 flex justify-end">
        <Button onClick={handleSave} isLoading={isSaving} className="shadow-lg">
          Guardar cambios
        </Button>
      </div>
    </div>
  );
}
