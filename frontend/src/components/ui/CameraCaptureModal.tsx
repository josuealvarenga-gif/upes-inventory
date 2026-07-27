'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface CameraCaptureModalProps {
  open: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
}

/**
 * Real webcam capture via navigator.mediaDevices.getUserMedia — an
 * `<input type="file" capture>` only reliably opens a camera on mobile;
 * on desktop it just opens the OS file picker. This shows the live feed in
 * a <video>, grabs a frame onto a hidden <canvas> on "Capturar", and lets
 * the user retake before handing the file back to the caller. The stream is
 * always stopped on close/unmount so the camera light doesn't stay on.
 */
export function CameraCaptureModal({ open, onClose, onCapture }: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  function stopStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  async function startStream() {
    setError(null);
    setCapturedUrl(null);
    setIsStarting(true);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Este navegador no permite acceder a la cámara. Puedes subir una foto desde tu dispositivo en su lugar.');
      setIsStarting(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      setError('No se pudo acceder a la cámara. Puedes subir una foto desde tu dispositivo en su lugar.');
    } finally {
      setIsStarting(false);
    }
  }

  useEffect(() => {
    if (open) {
      void startStream();
    } else {
      stopStream();
      setCapturedUrl(null);
      setError(null);
    }

    return () => stopStream();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function handleCapture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

    setCapturedUrl(canvas.toDataURL('image/jpeg'));
    // Freeze on the captured frame — no need to keep the camera running
    // while the user decides whether to keep it or retake.
    stopStream();
  }

  function handleRetake() {
    void startStream();
  }

  function handleUse() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `foto-${Date.now()}.jpg`, { type: 'image/jpeg' });
        onCapture(file);
        handleClose();
      },
      'image/jpeg',
      0.9
    );
  }

  function handleClose() {
    stopStream();
    onClose();
  }

  return (
    <Modal open={open} title="Tomar foto" onClose={handleClose}>
      <div className="flex flex-col items-center gap-4">
        {error ? (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-center text-sm text-red-700">{error}</p>
        ) : capturedUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={capturedUrl} alt="Foto capturada" className="max-h-80 rounded-lg object-contain" />
        ) : (
          <div className="relative flex h-64 w-full items-center justify-center overflow-hidden rounded-lg bg-gray-900">
            {isStarting && <p className="absolute text-sm text-gray-300">Abriendo cámara…</p>}
            <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />

        <div className="flex gap-2">
          {error ? (
            <Button type="button" variant="secondary" onClick={handleClose}>
              Cerrar
            </Button>
          ) : capturedUrl ? (
            <>
              <Button type="button" variant="secondary" onClick={handleRetake}>
                <RotateCcw className="h-4 w-4" />
                Volver a tomar
              </Button>
              <Button type="button" onClick={handleUse}>
                Usar esta foto
              </Button>
            </>
          ) : (
            <Button type="button" onClick={handleCapture} disabled={isStarting}>
              <Camera className="h-4 w-4" />
              Capturar
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
