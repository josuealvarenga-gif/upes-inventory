'use client';

import { useEffect, useRef } from 'react';
import { Modal } from '@/components/ui/Modal';

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
  onScan: (value: string) => void;
}

export function QrScannerModal({ open, onClose, onScan }: QrScannerModalProps) {
  const containerId = 'qr-scanner-region';
  const scannerRef = useRef<import('html5-qrcode').Html5QrcodeScanner | null>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;

    import('html5-qrcode').then(({ Html5QrcodeScanner, Html5QrcodeSupportedFormats }) => {
      if (cancelled) return;

      const scanner = new Html5QrcodeScanner(
        containerId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.UPC_A,
          ],
        },
        false
      );

      scanner.render(
        (decodedText) => {
          onScan(decodedText);
          scanner.clear().catch(() => undefined);
        },
        () => undefined
      );

      scannerRef.current = scanner;
    });

    return () => {
      cancelled = true;
      scannerRef.current?.clear().catch(() => undefined);
      scannerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Modal open={open} title="Escanear código QR / código de barras" onClose={onClose}>
      <p className="mb-3 text-sm text-gray-500">Apunta la cámara al código QR o de barras del producto o número de serie.</p>
      <div id={containerId} />
    </Modal>
  );
}
