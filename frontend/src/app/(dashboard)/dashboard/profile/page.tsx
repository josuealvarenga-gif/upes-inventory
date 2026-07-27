'use client';

import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Camera, KeyRound, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CameraCaptureModal } from '@/components/ui/CameraCaptureModal';
import { Card } from '@/components/ui/Card';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { authApi } from '@/lib/api/auth';
import { extractErrorMessage } from '@/lib/api/client';
import { usersApi } from '@/lib/api/users';
import { useAuthStore } from '@/store/authStore';

const MAX_SIZE = 5 * 1024 * 1024;

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  if (!user) return null;

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isChangingPassword) return;

    if (newPassword !== newPasswordConfirmation) {
      toast.error('Las contraseñas nuevas no coinciden.');
      return;
    }

    setIsChangingPassword(true);
    try {
      await authApi.changePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: newPasswordConfirmation,
      });
      toast.success('Contraseña actualizada correctamente.');
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirmation('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'No se pudo actualizar la contraseña.'));
    } finally {
      setIsChangingPassword(false);
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      toast.error('La foto debe ser JPG o PNG.');
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error('La foto no puede pesar más de 5 MB.');
      return;
    }

    setPreview(URL.createObjectURL(file));
    void handleUpload(file);
  }

  async function handleUpload(file: File) {
    if (!user) return;
    setIsSaving(true);
    try {
      const updated = await usersApi.uploadPhoto(user.id, file);
      setUser(updated);
      toast.success('Foto de perfil actualizada.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
      setPreview(null);
    }
  }

  async function handleRemove() {
    if (!user) return;
    setIsSaving(true);
    try {
      const updated = await usersApi.removePhoto(user.id);
      setUser(updated);
      toast.success('Foto de perfil eliminada.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mi perfil</h1>
        <p className="text-sm text-gray-500">Actualiza tu foto de perfil y revisa tus datos de cuenta.</p>
      </div>

      <Card>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <div className="flex flex-col items-center gap-3">
            <Avatar
              name={user.name}
              photoUrl={preview ?? user.profile_photo_url}
              role={user.role}
              size="lg"
            />
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                isLoading={isSaving}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5" />
                {user.profile_photo_url ? 'Cambiar foto' : 'Subir foto'}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setCameraOpen(true)} disabled={isSaving}>
                <Camera className="h-3.5 w-3.5" />
                Tomar foto
              </Button>
              {user.profile_photo_url && (
                <Button type="button" variant="danger" size="sm" onClick={handleRemove} disabled={isSaving}>
                  <Trash2 className="h-3.5 w-3.5" />
                  Quitar
                </Button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={handleFileChange}
            />
            <CameraCaptureModal open={cameraOpen} onClose={() => setCameraOpen(false)} onCapture={(file) => { setPreview(URL.createObjectURL(file)); void handleUpload(file); }} />
            <p className="text-center text-xs text-gray-400">JPG o PNG, máximo 5 MB.</p>
          </div>

          <div className="flex flex-1 flex-col gap-3 pt-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Nombre</p>
              <p className="text-sm font-medium text-gray-800">{user.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Correo</p>
              <p className="text-sm text-gray-700">{user.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Teléfono</p>
              <p className="text-sm text-gray-700">{user.phone ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Rol</p>
              <Badge tone="blue">{user.role_label}</Badge>
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-gray-400" />
          <h2 className="text-base font-semibold text-gray-900">Cambiar contraseña</h2>
        </div>
        <form onSubmit={handleChangePassword} className="flex max-w-sm flex-col gap-4">
          <PasswordInput
            label="Contraseña actual"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <PasswordInput
            label="Nueva contraseña"
            autoComplete="new-password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <PasswordInput
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            required
            minLength={8}
            value={newPasswordConfirmation}
            onChange={(e) => setNewPasswordConfirmation(e.target.value)}
          />
          <p className="text-xs text-gray-400">Mínimo 8 caracteres, con mayúsculas, minúsculas y números.</p>
          <Button type="submit" isLoading={isChangingPassword} className="w-fit">
            Actualizar contraseña
          </Button>
        </form>
      </Card>
    </div>
  );
}
