'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { PasswordInput } from '@/components/ui/PasswordInput';
import { authApi } from '@/lib/api/auth';
import { extractErrorMessage } from '@/lib/api/client';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const email = searchParams.get('email') ?? '';

  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const missingLinkData = !token || !email;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    setError(null);

    if (password !== passwordConfirmation) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setIsLoading(true);
    try {
      await authApi.resetPassword({ email, token, password, password_confirmation: passwordConfirmation });
      toast.success('Contraseña restablecida. Ya puedes iniciar sesión.');
      router.push('/login');
    } catch (err) {
      setError(extractErrorMessage(err, 'No se pudo restablecer la contraseña.'));
    } finally {
      setIsLoading(false);
    }
  }

  if (missingLinkData) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900">Enlace inválido</h2>
        <p className="text-sm text-gray-500">
          Este enlace de recuperación está incompleto o ya fue usado. Solicita uno nuevo.
        </p>
        <Link href="/forgot-password" className="mt-2 text-sm font-medium text-primary-600 hover:underline">
          Solicitar un nuevo enlace
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link href="/login" className="mb-4 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft className="h-4 w-4" />
        Volver al login
      </Link>
      <h2 className="mb-2 text-xl font-semibold text-gray-900">Restablecer contraseña</h2>
      <p className="mb-6 text-sm text-gray-500">
        Elige una nueva contraseña para <span className="font-medium text-gray-700">{email}</span>.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <PasswordInput
          label="Nueva contraseña"
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordInput
          label="Confirmar nueva contraseña"
          name="password_confirmation"
          autoComplete="new-password"
          required
          minLength={8}
          value={passwordConfirmation}
          onChange={(e) => setPasswordConfirmation(e.target.value)}
        />
        <p className="text-xs text-gray-400">Mínimo 8 caracteres, con mayúsculas, minúsculas y números.</p>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" isLoading={isLoading} disabled={isLoading} className="mt-2 w-full justify-center">
          {isLoading ? 'Guardando…' : 'Restablecer contraseña'}
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
