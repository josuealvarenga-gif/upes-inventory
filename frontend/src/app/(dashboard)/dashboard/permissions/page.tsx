'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { PermissionMatrixEditor } from '@/components/permissions/PermissionMatrixEditor';
import { extractErrorMessage } from '@/lib/api/client';
import { rolePermissionsApi } from '@/lib/api/permissions';
import { isAdminRole } from '@/lib/roles';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import type { PermissionAction, PermissionMatrix, PermissionModule, Role } from '@/types';

const ROLE_TABS: { value: Role; label: string; dot: string }[] = [
  { value: 'super_admin', label: 'Super Administrador', dot: 'bg-purple-600' },
  { value: 'admin', label: 'Administrador', dot: 'bg-indigo-500' },
  { value: 'editor', label: 'Editor', dot: 'bg-amber-500' },
  { value: 'bodeguero', label: 'Bodeguero', dot: 'bg-teal-500' },
  { value: 'viewer', label: 'Visualizador', dot: 'bg-gray-400' },
];

export default function PermissionsPage() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);

  const [selectedRole, setSelectedRole] = useState<Role>('editor');
  const [matrix, setMatrix] = useState<PermissionMatrix | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (role && !isAdminRole(role)) {
      router.replace('/dashboard');
    }
  }, [role, router]);

  useEffect(() => {
    setIsLoading(true);
    rolePermissionsApi
      .get(selectedRole)
      .then((response) => setMatrix(response.permissions))
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, [selectedRole]);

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
    if (!matrix) return;

    setIsSaving(true);
    try {
      const response = await rolePermissionsApi.update(selectedRole, matrix);
      setMatrix(response.permissions);
      toast.success('Permisos actualizados correctamente.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  if (role && !isAdminRole(role)) {
    return null;
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Permisos por rol</h1>
        <p className="text-sm text-gray-500">
          Define el acceso por defecto de cada rol. Estos valores se usan como base para cualquier usuario que no
          tenga un acceso individual asignado — ajustable por usuario en{' '}
          <a href="/dashboard/users" className="font-medium text-primary-600 hover:underline">
            Usuarios
          </a>
          .
        </p>
      </div>

      <div className="flex gap-2">
        {ROLE_TABS.map((tab) => (
          <Button
            key={tab.value}
            variant={selectedRole === tab.value ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setSelectedRole(tab.value)}
          >
            <span className={cn('h-2 w-2 rounded-full', tab.dot)} />
            {tab.label}
          </Button>
        ))}
      </div>

      {isLoading || !matrix ? (
        <Card>
          <Spinner />
        </Card>
      ) : (
        <PermissionMatrixEditor matrix={matrix} onToggle={toggle} />
      )}

      <div className="sticky bottom-4 flex justify-end">
        <Button onClick={handleSave} isLoading={isSaving} disabled={isLoading || !matrix} className="shadow-lg">
          Guardar cambios
        </Button>
      </div>
    </div>
  );
}
