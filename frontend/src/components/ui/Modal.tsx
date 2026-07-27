'use client';

import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

const SIZE_CLASSES = {
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: keyof typeof SIZE_CLASSES;
}

export function Modal({ open, title, onClose, children, size = 'md' }: ModalProps) {
  if (!open) return null;

  return (
    <Fragment>
      <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className={`max-h-[90vh] w-full overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6 ${SIZE_CLASSES[size]}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              aria-label="Cerrar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {children}
        </div>
      </div>
    </Fragment>
  );
}
