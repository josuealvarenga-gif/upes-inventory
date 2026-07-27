'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, BellRing, ChevronLeft, LayoutGrid, QrCode, X } from 'lucide-react';
import { alertsApi } from '@/lib/api/alerts';
import { notificationsApi } from '@/lib/api/notifications';
import { GlobalLabelModal } from '@/components/inventory/GlobalLabelModal';
import { isAdminRole } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import type { AppNotification, Alert } from '@/types';

type View = 'menu' | 'alerts' | 'notifications';

/**
 * Bottom-right floating hub that consolidates the QR/barcode generator and
 * both notification bells (inventory alerts + resource-request notices) so
 * the topbar doesn't get crowded with icons. Each item keeps the exact
 * fetch/mark-as-read/navigate behavior it had as a standalone topbar icon —
 * only the entry point moved.
 */
export function FloatingActionButton() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);
  const isAdmin = isAdminRole(role);

  const [open, setOpen] = useState(false);
  const [view, setView] = useState<View>('menu');
  const [labelModalOpen, setLabelModalOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    alertsApi.unreadCount().then(setUnreadAlerts).catch(() => setUnreadAlerts(0));
    if (isAdmin) {
      notificationsApi.unreadCount().then(setUnreadNotifications).catch(() => setUnreadNotifications(0));
    }
  }, [isAdmin]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setView('menu');
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function toggleOpen() {
    setOpen((prev) => !prev);
    setView('menu');
  }

  async function openAlerts() {
    setView('alerts');
    const { data } = await alertsApi.list({ per_page: 8 });
    setAlerts(data);
  }

  async function openNotifications() {
    setView('notifications');
    const { data } = await notificationsApi.list({ per_page: 8 });
    setNotifications(data);
  }

  async function handleAlertClick(alert: Alert) {
    if (!alert.is_read) {
      await alertsApi.markAsRead(alert.id);
      setUnreadAlerts((prev) => Math.max(0, prev - 1));
    }
    setOpen(false);
    setView('menu');
    router.push('/dashboard/alerts');
  }

  async function handleNotificationClick(notification: AppNotification) {
    if (!notification.is_read) {
      await notificationsApi.markAsRead(notification.id);
      setUnreadNotifications((prev) => Math.max(0, prev - 1));
    }
    setOpen(false);
    setView('menu');
    router.push('/dashboard/requests');
  }

  const totalUnread = unreadAlerts + unreadNotifications;

  return (
    <div ref={containerRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl">
          {view === 'menu' && (
            <div className="flex flex-col p-2">
              <button
                onClick={() => {
                  setLabelModalOpen(true);
                  setOpen(false);
                }}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <QrCode className="h-4 w-4 text-gray-500" />
                Generar QR / Código de barras
              </button>

              <button
                onClick={openAlerts}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <span className="flex items-center gap-3">
                  <AlertTriangle className="h-4 w-4 text-gray-500" />
                  Alertas
                </span>
                {unreadAlerts > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                    {unreadAlerts > 9 ? '9+' : unreadAlerts}
                  </span>
                )}
              </button>

              {isAdmin && (
                <button
                  onClick={openNotifications}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <span className="flex items-center gap-3">
                    <BellRing className="h-4 w-4 text-gray-500" />
                    Solicitudes de salida
                  </span>
                  {unreadNotifications > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--accent-600,#2563eb)] px-1 text-[10px] font-semibold text-white">
                      {unreadNotifications > 9 ? '9+' : unreadNotifications}
                    </span>
                  )}
                </button>
              )}
            </div>
          )}

          {view === 'alerts' && (
            <div>
              <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2.5">
                <button onClick={() => setView('menu')} className="rounded p-1 text-gray-400 hover:bg-gray-100">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Alertas</span>
              </div>
              {alerts.length === 0 ? (
                <p className="px-4 py-3 text-sm text-gray-400">Sin alertas.</p>
              ) : (
                <ul className="max-h-80 overflow-y-auto">
                  {alerts.map((alert) => (
                    <li key={alert.id}>
                      <button
                        onClick={() => handleAlertClick(alert)}
                        className="block w-full border-b border-gray-50 px-4 py-2.5 text-left text-sm last:border-0 hover:bg-gray-50"
                      >
                        <p className={alert.is_read ? 'text-gray-500' : 'font-medium text-gray-800'}>{alert.message}</p>
                        <p className="mt-0.5 text-xs text-gray-400">{new Date(alert.created_at).toLocaleString('es-SV')}</p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {view === 'notifications' && (
            <div>
              <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2.5">
                <button onClick={() => setView('menu')} className="rounded p-1 text-gray-400 hover:bg-gray-100">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Solicitudes de salida</span>
              </div>
              {notifications.length === 0 ? (
                <p className="px-4 py-3 text-sm text-gray-400">Sin notificaciones.</p>
              ) : (
                <ul className="max-h-80 overflow-y-auto">
                  {notifications.map((notification) => (
                    <li key={notification.id}>
                      <button
                        onClick={() => handleNotificationClick(notification)}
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
      )}

      <button
        onClick={toggleOpen}
        aria-label="Accesos rápidos"
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-600,#2563eb)] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[var(--accent-700,#1d4ed8)]"
      >
        {open ? <X className="h-6 w-6" /> : <LayoutGrid className="h-6 w-6" />}
        {!open && totalUnread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
            {totalUnread > 9 ? '9+' : totalUnread}
          </span>
        )}
      </button>

      <GlobalLabelModal open={labelModalOpen} onClose={() => setLabelModalOpen(false)} />
    </div>
  );
}
