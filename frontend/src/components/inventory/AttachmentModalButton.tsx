'use client';

import { useState } from 'react';
import { Paperclip } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { AttachmentUploader } from '@/components/inventory/AttachmentUploader';
import type { AttachableType } from '@/lib/api/attachments';

interface AttachmentModalButtonProps {
  attachableType: AttachableType;
  attachableId: string;
  title: string;
  label?: string;
  required?: boolean;
}

export function AttachmentModalButton({ attachableType, attachableId, title, label, required }: AttachmentModalButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
        aria-label="Documentos adjuntos"
      >
        <Paperclip className="h-4 w-4" />
      </button>

      <Modal open={open} title={title} onClose={() => setOpen(false)}>
        <AttachmentUploader attachableType={attachableType} attachableId={attachableId} label={label} required={required} />
      </Modal>
    </>
  );
}
