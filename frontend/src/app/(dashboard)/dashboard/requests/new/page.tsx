'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { extractErrorMessage } from '@/lib/api/client';
import { itemsApi } from '@/lib/api/items';
import { resourceRequestsApi } from '@/lib/api/resourceRequests';
import type { Item } from '@/types';

interface RequestLine {
  item_id: string;
  quantity: number;
}

function emptyLine(): RequestLine {
  return { item_id: '', quantity: 1 };
}

export default function NewResourceRequestPage() {
  const router = useRouter();

  const [items, setItems] = useState<Item[]>([]);
  const [reason, setReason] = useState('');
  const [lines, setLines] = useState<RequestLine[]>([emptyLine()]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    itemsApi.list({ per_page: 200 }).then((res) => setItems(res.data));
  }, []);

  function updateLine(index: number, patch: Partial<RequestLine>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)));
  }

  function addLine() {
    setLines((prev) => [...prev, emptyLine()]);
  }

  function removeLine(index: number) {
    setLines((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  }

  const validLines = useMemo(() => lines.filter((l) => l.item_id && l.quantity > 0), [lines]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (!reason.trim() || validLines.length === 0) {
      toast.error('Agrega al menos un producto válido y el motivo de la solicitud.');

      return;
    }

    setIsSubmitting(true);
    try {
      await resourceRequestsApi.create({ reason: reason.trim(), items: validLines });
      toast.success('Solicitud enviada. Queda en espera de respuesta.');
      router.push('/dashboard/requests');
    } catch (err) {
      toast.error(extractErrorMessage(err));
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard/requests')} className="mb-2 -ml-2">
          <ArrowLeft className="h-4 w-4" />
          Volver
        </Button>
        <h1 className="text-2xl font-bold text-gray-900">Hacer nueva solicitud de salida</h1>
        <p className="text-sm text-gray-500">Selecciona los productos, la cantidad, y el motivo de la solicitud.</p>
      </div>

      <Card className="max-w-2xl">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-gray-700">Productos solicitados</p>
            {lines.map((line, index) => (
              <div key={index} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_120px_auto]">
                <Select value={line.item_id} onChange={(e) => updateLine(index, { item_id: e.target.value })}>
                  <option value="">Selecciona un producto…</option>
                  {items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.sku} — {item.name}
                    </option>
                  ))}
                </Select>
                <Input
                  type="number"
                  min={1}
                  placeholder="Cantidad"
                  value={line.quantity}
                  onChange={(e) => updateLine(index, { quantity: Number(e.target.value) })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeLine(index)}
                  aria-label="Quitar producto"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            <Button type="button" variant="secondary" size="sm" onClick={addLine} className="w-fit">
              <Plus className="h-4 w-4" />
              Agregar producto
            </Button>
          </div>

          <Textarea
            label="Motivo / justificación de la solicitud"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ej. Reposición de equipo dañado en cliente X"
            required
          />

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="secondary" onClick={() => router.push('/dashboard/requests')}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Enviar solicitud
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
