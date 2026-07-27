'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authApi } from '@/lib/api/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    try {
      await authApi.forgotPassword(email);
    } finally {
      // Always show the same confirmation, whether or not the request actually
      // succeeded server-side or the email exists — never leaks account existence.
      setIsLoading(false);
      setSent(true);
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <MailCheck className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold text-gray-900">Revisa tu correo</h2>
        <p className="text-sm text-gray-500">
          Si el correo <span className="font-medium text-gray-700">{email}</span> existe en nuestro sistema, se envió un
          enlace para restablecer tu contraseña. El enlace vence en 60 minutos.
        </p>
        <Link href="/login" className="mt-2 text-sm font-medium text-primary-600 hover:underline">
          Volver a iniciar sesión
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
      <h2 className="mb-2 text-xl font-semibold text-gray-900">¿Olvidaste tu contraseña?</h2>
      <p className="mb-6 text-sm text-gray-500">
        Ingresa tu correo y te enviaremos un enlace para elegir una nueva contraseña.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Correo institucional"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Button type="submit" isLoading={isLoading} disabled={isLoading} className="mt-2 w-full justify-center">
          {isLoading ? 'Enviando…' : 'Enviar enlace de recuperación'}
        </Button>
      </form>
    </div>
  );
}
