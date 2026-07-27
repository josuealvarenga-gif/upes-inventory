'use client';

import { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { extractErrorMessage } from '@/lib/api/client';
import { labelsApi } from '@/lib/api/labels';

interface LabelModalProps {
  open: boolean;
  onClose: () => void;
  kind: 'serial' | 'lot';
  id: string;
  code: string;
}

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
  win.onload = () => {
    win.print();
  };
}

export function LabelModal({ open, onClose, kind, id, code }: LabelModalProps) {
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [barcodeUrl, setBarcodeUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    setIsLoading(true);
    const qrPromise = kind === 'serial' ? labelsApi.serialQrCode(id) : labelsApi.lotQrCode(id);
    const barcodePromise = kind === 'serial' ? labelsApi.serialBarcode(id) : labelsApi.lotBarcode(id);

    Promise.all([qrPromise, barcodePromise])
      .then(([qr, barcode]) => {
        setQrUrl(qr);
        setBarcodeUrl(barcode);
      })
      .catch((err) => toast.error(extractErrorMessage(err)))
      .finally(() => setIsLoading(false));

    return () => {
      setQrUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setBarcodeUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, kind, id]);

  return (
    <Modal open={open} title={`Etiquetas — ${code}`} onClose={onClose}>
      {isLoading || !qrUrl || !barcodeUrl ? (
        <Spinner />
      ) : (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-100 p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Código QR</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrUrl} alt={`QR ${code}`} className="h-32 w-32" />
              <div className="flex gap-2">
                <a href={qrUrl} download={`${code}-qr.png`}>
                  <Button type="button" variant="secondary" size="sm">
                    <Download className="h-3.5 w-3.5" />
                    PNG
                  </Button>
                </a>
                <Button type="button" variant="secondary" size="sm" onClick={() => printImage(qrUrl, code)}>
                  <Printer className="h-3.5 w-3.5" />
                  Imprimir
                </Button>
              </div>
            </div>

            <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-100 p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Código de barras</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={barcodeUrl} alt={`Código de barras ${code}`} className="h-32 max-w-full" />
              <div className="flex gap-2">
                <a href={barcodeUrl} download={`${code}-barcode.png`}>
                  <Button type="button" variant="secondary" size="sm">
                    <Download className="h-3.5 w-3.5" />
                    PNG
                  </Button>
                </a>
                <Button type="button" variant="secondary" size="sm" onClick={() => printImage(barcodeUrl, code)}>
                  <Printer className="h-3.5 w-3.5" />
                  Imprimir
                </Button>
              </div>
            </div>
          </div>
          <p className="text-center font-mono text-sm text-gray-500">{code}</p>
        </div>
      )}
    </Modal>
  );
}
