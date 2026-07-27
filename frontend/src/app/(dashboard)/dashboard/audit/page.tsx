'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Download, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { auditLogsApi, type AuditLogFilters } from '@/lib/api/auditLogs';
import { extractErrorMessage } from '@/lib/api/client';
import { usersApi } from '@/lib/api/users';
import { useDebounce } from '@/hooks/useDebounce';
import { isAdminRole } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import { formatDate } from '@/lib/utils';
import type { AuditLog, AuditLogDetail, PaginationMeta, User } from '@/types';

const ACTION_OPTIONS = [
  { value: 'created', label: 'Creación' },
  { value: 'updated', label: 'Actualización' },
  { value: 'deleted', label: 'Eliminación' },
];

const ACTION_TONE: Record<string, 'green' | 'blue' | 'red'> = {
  created: 'green',
  updated: 'blue',
  deleted: 'red',
};

const MODULE_LABELS: Record<string, string> = {
  item: 'Artículos',
  item_serial: 'Números de serie',
  item_lot: 'Lotes',
  stock_movement: 'Movimientos',
  transfer: 'Transferencias',
  user: 'Usuarios',
  purchase_order: 'Órdenes de compra',
  physical_count: 'Conteos físicos',
  supplier: 'Proveedores',
  client: 'Clientes',
  role_permission: 'Permisos',
  attachment: 'Adjuntos',
  work_order: 'Órdenes de trabajo',
};

interface Filters {
  user_id: string;
  action: string;
  auditable_type: string;
  date_from: string;
  date_to: string;
  search: string;
}

const EMPTY_FILTERS: Filters = {
  user_id: '',
  action: '',
  auditable_type: '',
  date_from: '',
  date_to: '',
  search: '',
};

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export default function AuditPage() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const debouncedSearch = useDebounce(filters.search);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const [users, setUsers] = useState<User[]>([]);
  const [modules, setModules] = useState<string[]>([]);

  const [detail, setDetail] = useState<AuditLogDetail | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    if (role && !isAdminRole(role)) {
      router.replace('/dashboard');
    }
  }, [role, router]);

  useEffect(() => {
    usersApi.list({ per_page: 100 }).then((res) => setUsers(res.data));
    auditLogsApi.modules().then(setModules);
  }, []);

  function buildParams(): Omit<AuditLogFilters, 'page' | 'per_page'> {
    return {
      user_id: filters.user_id || undefined,
      action: filters.action || undefined,
      auditable_type: filters.auditable_type || undefined,
      date_from: filters.date_from || undefined,
      date_to: filters.date_to || undefined,
      search: debouncedSearch || undefined,
    };
  }

  async function load() {
    setIsLoading(true);
    try {
      const response = await auditLogsApi.list({ ...buildParams(), page });
      setLogs(response.data);
      setMeta(response.meta);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters.user_id, filters.action, filters.auditable_type, filters.date_from, filters.date_to, debouncedSearch]);

  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  async function openDetail(log: AuditLog) {
    setDetailOpen(true);
    setIsLoadingDetail(true);
    try {
      const full = await auditLogsApi.get(log.id);
      setDetail(full);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoadingDetail(false);
    }
  }

  async function handleExport() {
    setIsExporting(true);
    try {
      const blob = await auditLogsApi.export(buildParams());
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'audit_logs.xlsx';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response && err.response.data instanceof Blob) {
        try {
          const parsed = JSON.parse(await err.response.data.text());
          toast.error(parsed.message ?? 'No se pudo exportar el archivo.');
        } catch {
          toast.error('No se pudo exportar el archivo.');
        }
      } else {
        toast.error(extractErrorMessage(err));
      }
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Auditoría</h1>
          <p className="text-sm text-gray-500">Historial completo de creaciones, cambios y eliminaciones en el sistema.</p>
        </div>
        <Button variant="secondary" onClick={handleExport} isLoading={isExporting}>
          <Download className="h-4 w-4" />
          Exportar a Excel
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Input
          label="Buscar"
          placeholder="Texto en valores..."
          value={filters.search}
          onChange={(e) => updateFilter('search', e.target.value)}
        />
        <Select label="Usuario" value={filters.user_id} onChange={(e) => updateFilter('user_id', e.target.value)}>
          <option value="">Todos</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name}
            </option>
          ))}
        </Select>
        <Select label="Acción" value={filters.action} onChange={(e) => updateFilter('action', e.target.value)}>
          <option value="">Todas</option>
          {ACTION_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select label="Módulo" value={filters.auditable_type} onChange={(e) => updateFilter('auditable_type', e.target.value)}>
          <option value="">Todos</option>
          {modules.map((module) => (
            <option key={module} value={module}>
              {MODULE_LABELS[module] ?? module}
            </option>
          ))}
        </Select>
        <Input
          label="Desde"
          type="date"
          value={filters.date_from}
          onChange={(e) => updateFilter('date_from', e.target.value)}
        />
        <Input label="Hasta" type="date" value={filters.date_to} onChange={(e) => updateFilter('date_to', e.target.value)} />
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <Spinner />
        ) : logs.length === 0 ? (
          <EmptyState message="No hay eventos de auditoría con estos filtros." />
        ) : (
          <>
            {/* Desktop/tablet: full table. Mobile: one stacked card per event
                instead of a cramped 6-column table forced into horizontal scroll. */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-500">
                    <th className="px-4 py-3 font-medium">Fecha</th>
                    <th className="px-4 py-3 font-medium">Usuario</th>
                    <th className="px-4 py-3 font-medium">Acción</th>
                    <th className="px-4 py-3 font-medium">Módulo</th>
                    <th className="px-4 py-3 font-medium">Resumen</th>
                    <th className="px-4 py-3 font-medium text-right">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} className="border-b border-gray-50 last:border-0">
                      <td className="px-4 py-3 text-gray-500">{formatDate(log.created_at)}</td>
                      <td className="px-4 py-3 text-gray-700">{log.user?.name ?? 'Sistema'}</td>
                      <td className="px-4 py-3">
                        <Badge tone={ACTION_TONE[log.action] ?? 'gray'}>{ACTION_OPTIONS.find((a) => a.value === log.action)?.label ?? log.action}</Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{MODULE_LABELS[log.auditable_type] ?? log.auditable_type}</td>
                      <td className="px-4 py-3 text-gray-500">
                        {log.changed_fields.length > 0 ? log.changed_fields.slice(0, 4).join(', ') : '—'}
                        {log.changed_fields.length > 4 && ` +${log.changed_fields.length - 4}`}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => openDetail(log)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-primary-600"
                          aria-label="Ver detalle"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col divide-y divide-gray-100 md:hidden">
              {logs.map((log) => (
                <button
                  key={log.id}
                  onClick={() => openDetail(log)}
                  className="flex flex-col gap-2 p-4 text-left active:bg-gray-50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={ACTION_TONE[log.action] ?? 'gray'}>{ACTION_OPTIONS.find((a) => a.value === log.action)?.label ?? log.action}</Badge>
                    <span className="text-xs text-gray-400">{formatDate(log.created_at)}</span>
                  </div>
                  <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                    <span className="text-gray-400">Usuario</span>
                    <span className="text-gray-700">{log.user?.name ?? 'Sistema'}</span>
                    <span className="text-gray-400">Módulo</span>
                    <span className="text-gray-600">{MODULE_LABELS[log.auditable_type] ?? log.auditable_type}</span>
                    <span className="text-gray-400">Resumen</span>
                    <span className="text-gray-500">
                      {log.changed_fields.length > 0 ? log.changed_fields.slice(0, 4).join(', ') : '—'}
                      {log.changed_fields.length > 4 && ` +${log.changed_fields.length - 4}`}
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-medium text-primary-600">
                    <Eye className="h-3.5 w-3.5" />
                    Ver detalle
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {meta && <Pagination meta={meta} onPageChange={setPage} />}
      </div>

      <Modal
        open={detailOpen}
        size="xl"
        title={detail ? `Detalle del evento — ${MODULE_LABELS[detail.auditable_type] ?? detail.auditable_type}` : 'Detalle del evento'}
        onClose={() => {
          setDetailOpen(false);
          setDetail(null);
        }}
      >
        {isLoadingDetail || !detail ? (
          <Spinner />
        ) : (
          <div className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1">
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
              <Badge tone={ACTION_TONE[detail.action] ?? 'gray'}>
                {ACTION_OPTIONS.find((a) => a.value === detail.action)?.label ?? detail.action}
              </Badge>
              <span>{detail.user?.name ?? 'Sistema'}</span>
              <span>·</span>
              <span>{formatDate(detail.created_at)}</span>
              {detail.ip_address && (
                <>
                  <span>·</span>
                  <span>IP {detail.ip_address}</span>
                </>
              )}
            </div>

            {detail.diff.length === 0 ? (
              <p className="text-sm text-gray-400">Este evento no registró cambios de valores.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500">
                      <th className="px-3 py-2 font-medium">Campo</th>
                      <th className="px-3 py-2 font-medium">Antes</th>
                      <th className="px-3 py-2 font-medium">Después</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detail.diff.map((entry) => (
                      <tr key={entry.field} className="border-b border-gray-50 last:border-0 align-top">
                        <td className="px-3 py-2 font-medium text-gray-700">{entry.field}</td>
                        <td className="px-3 py-2 text-red-600">{formatValue(entry.before)}</td>
                        <td className="px-3 py-2 text-green-700">{formatValue(entry.after)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
