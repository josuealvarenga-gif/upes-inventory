'use client';

import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Download, Printer, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { extractErrorMessage } from '@/lib/api/client';
import { labelsApi, type ResolvedProductCode } from '@/lib/api/labels';

interface GlobalLabelModalProps {
  open: boolean;
  onClose: () => void;
  initialCode?: string;
}

const TYPE_LABEL: Record<ResolvedProductCode['type'], string> = {
  serial: 'Número de serie',
  lot: 'Lote',
  item: 'Artículo (SKU)',
};

const TYPE_TONE: Record<ResolvedProductCode['type'], 'blue' | 'teal' | 'purple'> = {
  serial: 'blue',
  lot: 'teal',
  item: 'purple',
};

function printImage(url: string, code: string) {
  const win = window.open('', '_blank', 'width=420,height=520');
  if (!win) return;

  win.document.write(`
    <!doctype html>
    <html>
      <head><title>Etiqueta ${code}</title></head>
      <body style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-family:sans-serif;margin:0;padding:24px;">
        <img src="${url}" style="max-width:100%;" />
        <p style="font-size:14px;color:#333;">${code}</p>
      </body>
    </html>
  `);
  win.document.close();
  win.onload = () => win.print();
}

export function GlobalLabelModal({ open, onClose, initialCode }: GlobalLabelModalProps) {
  const [code, setCode] = useState(initialCode ?? '');
  const [format, setFormat] = useState<'qrcode' | 'barcode'>('qrcode');
  const [resolved, setResolved] = useState<ResolvedProductCode | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (!open) return;

    setCode(initialCode ?? '');
    setResolved(null);
    setImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });

    if (initialCode) {
      void generate(initialCode, format);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialCode]);

  async function generate(searchCode: string, searchFormat: 'qrcode' | 'barcode') {
    const trimmed = searchCode.trim();
    if (!trimmed) {
      toast.error('Escribe o escanea un código primero.');
      return;
    }

    setIsGenerating(true);
    try {
      const match = await labelsApi.resolveProductCode(trimmed);
      setResolved(match);

      const url = searchFormat === 'qrcode' ? await labelsApi.productQrCode(trimmed) : await labelsApi.productBarcode(trimmed);
      setImageUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch (err) {
      setResolved(null);
      setImageUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      toast.error(extractErrorMessage(err, 'No se encontró ningún producto, serie o lote con ese código.'));
    } finally {
      setIsGenerating(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void generate(code, format);
  }

  function handleClose() {
    setImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setResolved(null);
    onClose();
  }

  return (
    <Modal open={open} title="Generar QR / Código de barras" onClose={handleClose}>
      <div className="flex flex-col gap-4">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            label="SKU, número de serie o código de lote"
            placeholder="Escribe o escanea el código..."
            value={code}
            autoFocus
            onChange={(e) => setCode(e.target.value)}
          />
          <div className="flex items-end gap-2">
            <Select
              label="Tipo de etiqueta"
              value={format}
              onChange={(e) => setFormat(e.target.value as 'qrcode' | 'barcode')}
              className="flex-1"
            >
              <option value="qrcode">QR</option>
              <option value="barcode">Código de barras</option>
            </Select>
            <Button type="submit" isLoading={isGenerating}>
              <Search className="h-4 w-4" />
              Generar
            </Button>
          </div>
        </form>

        {isGenerating ? (
          <Spinner />
        ) : (
          imageUrl &&
          resolved && (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-gray-100 p-4">
              <Badge tone={TYPE_TONE[resolved.type]}>{TYPE_LABEL[resolved.type]}</Badge>
              <p className="text-center text-sm text-gray-600">{resolved.label}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={`${format === 'qrcode' ? 'QR' : 'Código de barras'} ${resolved.code}`}
                className={format === 'qrcode' ? 'h-40 w-40' : 'h-24 max-w-full'}
              />
              <p className="font-mono text-xs text-gray-500">{resolved.code}</p>
              <div className="flex gap-2">
                <a href={imageUrl} download={`${resolved.code}-${format}.png`}>
                  <Button type="button" variant="secondary" size="sm">
                    <Download className="h-3.5 w-3.5" />
                    Descargar imagen
                  </Button>
                </a>
                <Button type="button" variant="secondary" size="sm" onClick={() => printImage(imageUrl, resolved.code)}>
                  <Printer className="h-3.5 w-3.5" />
                  Imprimir
                </Button>
              </div>
            </div>
          )
        )}
      </div>
    </Modal>
  );
}
