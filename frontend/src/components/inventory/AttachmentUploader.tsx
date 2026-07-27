'use client';

import { useEffect, useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { Download, File, FileSpreadsheet, FileText, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { Spinner } from '@/components/ui/Spinner';
import { extractErrorMessage } from '@/lib/api/client';
import { attachmentsApi, type AttachableType, type Attachment } from '@/lib/api/attachments';
import { isAdminRole } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import { cn, formatDate } from '@/lib/utils';

interface AttachmentUploaderProps {
  attachableType: AttachableType;
  attachableId: string;
  label?: string;
  required?: boolean;
}

function iconFor(mimeType: string | null) {
  if (!mimeType) return File;
  if (mimeType.startsWith('image/')) return ImageIcon;
  if (mimeType.includes('sheet') || mimeType.includes('excel')) return FileSpreadsheet;
  if (mimeType.includes('pdf') || mimeType.includes('word')) return FileText;
  return File;
}

function formatSize(bytes: number | null): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AttachmentUploader({ attachableType, attachableId, label, required }: AttachmentUploaderProps) {
  const currentUser = useAuthStore((state) => state.user);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function load() {
    setIsLoading(true);
    try {
      const data = await attachmentsApi.list(attachableType, attachableId);
      setAttachments(data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attachableType, attachableId]);

  async function handleFile(file: File) {
    setIsUploading(true);
    try {
      await attachmentsApi.upload(attachableType, attachableId, file);
      toast.success('Documento adjuntado correctamente.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  async function handleDelete(attachment: Attachment) {
    if (!confirm(`¿Eliminar "${attachment.file_name}"? Esta acción no se puede deshacer.`)) return;

    try {
      await attachmentsApi.remove(attachment.id);
      toast.success('Adjunto eliminado.');
      await load();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  const showPendingWarning = required && !isLoading && attachments.length === 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-700">{label ?? 'Documentos de respaldo'}</p>
        {showPendingWarning && (
          <span className="rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-700">
            Sin documento adjunto
          </span>
        )}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-dashed px-4 py-5 text-center transition-colors',
          isDragging ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
        )}
      >
        <Upload className="h-5 w-5 text-gray-400" />
        <p className="text-xs text-gray-500">
          Arrastra un archivo o haz clic para subir <span className="text-gray-400">(PDF, imagen, Excel, Word — máx. 10MB)</span>
        </p>
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf,.jpg,.jpeg,.png,.xlsx,.docx"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = '';
          }}
        />
      </div>

      {isUploading && <Spinner />}

      {isLoading ? (
        <Spinner />
      ) : attachments.length > 0 ? (
        <ul className="flex flex-col gap-1.5">
          {attachments.map((attachment) => {
            const Icon = iconFor(attachment.mime_type);
            const canDelete = isAdminRole(currentUser?.role) || currentUser?.id === attachment.uploaded_by;

            return (
              <li
                key={attachment.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2 text-sm"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 text-gray-400" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-700">{attachment.file_name}</p>
                    <p className="text-xs text-gray-400">
                      {formatSize(attachment.size)} · {attachment.uploader?.name ?? 'Desconocido'} · {formatDate(attachment.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    onClick={() => attachmentsApi.download(attachment.id, attachment.file_name)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                    aria-label="Descargar"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(attachment)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-red-600"
                      aria-label="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-xs text-gray-400">Sin documentos adjuntos todavía.</p>
      )}
    </div>
  );
}
