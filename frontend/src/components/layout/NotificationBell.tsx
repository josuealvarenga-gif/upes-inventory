'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BellRing } from 'lucide-react';
import { notificationsApi } from '@/lib/api/notifications';
import type { AppNotification } from '@/types';

/**
 * Admin-only bell for resource-request events (new/approved/denied), kept
 * separate from the existing inventory Alerts bell so admins can tell "someone
 * needs a decision from me" apart from stock/warranty/count alerts.
 */
export function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<AppNotification[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    notificationsApi.unreadCount().then(setUnread).catch(() => setUnread(0));
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleOpen() {
    const next = !open;
    setOpen(next);

    if (next) {
      const { data } = await notificationsApi.list({ per_page: 8 });
      setItems(data);
    }
  }

  async function handleItemClick(notification: AppNotification) {
    if (!notification.is_read) {
      await notificationsApi.markAsRead(notification.id);
      setUnread((prev) => Math.max(0, prev - 1));
    }
    setOpen(false);
    router.push('/dashboard/requests');
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={handleOpen}
        className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100"
        aria-label="Notificaciones de solicitudes"
      >
        <BellRing className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-600 px-1 text-[10px] font-semibold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-1 w-80 rounded-lg border border-gray-200 bg-white shadow-lg">
          <div className="border-b border-gray-100 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Solicitudes de salida
          </div>
          {items.length === 0 ? (
            <p className="px-4 py-3 text-sm text-gray-400">Sin notificaciones.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((notification) => (
                <li key={notification.id}>
                  <button
                    onClick={() => handleItemClick(notification)}
                    className="block w-full border-b border-gray-50 px-4 py-2.5 text-left text-sm last:border-0 hover:bg-gray-50"
                  >
                    <p className={notification.is_read ? 'text-gray-500' : 'font-medium text-gray-800'}>
                      {notification.message}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-400">
                      {new Date(notification.created_at).toLocaleString('es-SV')}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
