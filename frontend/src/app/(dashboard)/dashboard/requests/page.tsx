'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { Textarea } from '@/components/ui/Textarea';
import { AttachmentModalButton } from '@/components/inventory/AttachmentModalButton';
import { extractErrorMessage } from '@/lib/api/client';
import { resourceRequestsApi } from '@/lib/api/resourceRequests';
import { isAdminRole } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import type { ResourceRequest, ResourceRequestStatus } from '@/types';

const STATUS_TONE: Record<ResourceRequestStatus, 'green' | 'red' | 'yellow'> = {
  aprobada: 'green',
  denegada: 'red',
  pendiente: 'yellow',
};

export default function ResourceRequestsPage() {
  const router = useRouter();
  const role = useAuthStore((state) => state.user?.role);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);
  const isAdmin = isAdminRole(role);

  const [myRequests, setMyRequests] = useState<ResourceRequest[]>([]);
  const [pendingRequests, setPendingRequests] = useState<ResourceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState<'mine' | 'pending'>('mine');

  const [denyTarget, setDenyTarget] = useState<ResourceRequest | null>(null);
  const [denyComment, setDenyComment] = useState('');
  const [isResponding, setIsResponding] = useState(false);

  async function loadRequests() {
    setIsLoading(true);
    try {
      const mine = await resourceRequestsApi.list({ per_page: 50 });
      setMyRequests(mine.data);

      if (isAdmin) {
        const pending = await resourceRequestsApi.list({ status: 'pendiente', per_page: 50 });
        setPendingRequests(pending.data);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    // Wait for the persisted auth store to finish reading localStorage before
    // fetching — otherwise `isAdmin` is briefly false on the first render
    // after any hard refresh / direct link, and the "pendientes" fetch never
    // fires on that pass (it silently only refetches on the NEXT store
    // update, which can visibly lag behind the page's own load).
    if (!hasHydrated) return;
    loadRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasHydrated, isAdmin]);

  async function handleApprove(request: ResourceRequest) {
    try {
      await resourceRequestsApi.approve(request.id);
      toast.success('Solicitud aprobada. Se generó la salida de inventario.');
      loadRequests();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  async function handleDeny(event: React.FormEvent) {
    event.preventDefault();
    if (!denyTarget || !denyComment.trim()) return;

    setIsResponding(true);
    try {
      await resourceRequestsApi.deny(denyTarget.id, denyComment.trim());
      toast.success('Solicitud denegada.');
      setDenyTarget(null);
      setDenyComment('');
      loadRequests();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsResponding(false);
    }
  }

  async function handleDownloadPdf(request: ResourceRequest) {
    try {
      const blob = await resourceRequestsApi.downloadPdf(request.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `solicitud-${request.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  }

  function renderRequestRow(request: ResourceRequest, showRequester: boolean) {
    return (
      <tr key={request.id} className="border-b border-gray-50 align-top">
        <td className="py-2.5 text-gray-800">
          {new Date(request.created_at).toLocaleDateString('es-SV')}
        </td>
        {showRequester && (
          <td className="py-2.5 text-gray-800">
            <div className="flex items-center gap-2.5">
              <Avatar
                name={request.user.name ?? '?'}
                photoUrl={request.user.profile_photo_url}
                role={request.user.role}
                size="sm"
              />
              <div>
                <p className="font-medium">{request.user.name}</p>
                <p className="text-xs text-gray-500">{request.user.email}</p>
                <p className="text-xs text-gray-500">
                  {request.user.role_label}
                  {request.user.phone ? ` · ${request.user.phone}` : ''}
                </p>
              </div>
            </div>
          </td>
        )}
        <td className="py-2.5 text-gray-800">
          <ul className="space-y-0.5">
            {request.items.map((line) => (
              <li key={line.id}>
                {line.quantity} × {line.item_name ?? line.item_sku}
              </li>
            ))}
          </ul>
        </td>
        <td className="py-2.5 text-gray-600">{request.reason}</td>
        <td className="py-2.5">
          <Badge tone={STATUS_TONE[request.status]}>{request.status_label}</Badge>
          {request.status === 'denegada' && request.admin_comment && (
            <p className="mt-1 text-xs text-red-600">{request.admin_comment}</p>
          )}
        </td>
        <td className="py-2.5">
          <div className="flex items-center gap-2">
            {isAdmin && request.status === 'pendiente' && (
              <>
                <Button size="sm" variant="primary" onClick={() => handleApprove(request)}>
                  Aprobar
                </Button>
                <Button size="sm" variant="danger" onClick={() => setDenyTarget(request)}>
                  Denegar
                </Button>
              </>
            )}
            <AttachmentModalButton
              attachableType="resource_request"
              attachableId={request.id}
              title={`Documentos — solicitud de ${request.user.name ?? 'usuario'}`}
              label="Autorización / respaldo de la solicitud"
            />
            <button
              onClick={() => handleDownloadPdf(request)}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              aria-label="Descargar PDF"
              title="Descargar PDF"
            >
              <Download className="h-4 w-4" />
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Solicitudes de salida</h1>
          <p className="text-sm text-gray-500">Solicita productos del inventario y da seguimiento a su aprobación.</p>
        </div>
        <Button onClick={() => router.push('/dashboard/requests/new')}>
          <Send className="h-4 w-4" />
          Hacer nueva solicitud de salida
        </Button>
      </div>

      {isAdmin && (
        <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1 w-fit">
          <Button variant={tab === 'mine' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('mine')}>
            Mis solicitudes
          </Button>
          <Button variant={tab === 'pending' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('pending')}>
            Pendientes de todos {pendingRequests.length > 0 && `(${pendingRequests.length})`}
          </Button>
        </div>
      )}

      <Card>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          {tab === 'pending' ? 'Solicitudes pendientes' : 'Historial de mis solicitudes'}
        </h2>

        {isLoading ? (
          <Spinner />
        ) : tab === 'pending' ? (
          pendingRequests.length === 0 ? (
            <EmptyState message="No hay solicitudes pendientes." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-gray-500">
                    <th className="py-2 font-medium">Fecha</th>
                    <th className="py-2 font-medium">Solicitante</th>
                    <th className="py-2 font-medium">Productos</th>
                    <th className="py-2 font-medium">Motivo</th>
                    <th className="py-2 font-medium">Estado</th>
                    <th className="py-2 font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>{pendingRequests.map((r) => renderRequestRow(r, true))}</tbody>
              </table>
            </div>
          )
        ) : myRequests.length === 0 ? (
          <EmptyState message="Aún no has hecho ninguna solicitud." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-gray-500">
                  <th className="py-2 font-medium">Fecha</th>
                  <th className="py-2 font-medium">Productos</th>
                  <th className="py-2 font-medium">Motivo</th>
                  <th className="py-2 font-medium">Estado</th>
                  <th className="py-2 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody>{myRequests.map((r) => renderRequestRow(r, false))}</tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={!!denyTarget} title="Denegar solicitud" onClose={() => setDenyTarget(null)}>
        <form onSubmit={handleDeny} className="flex flex-col gap-3">
          <Textarea
            label="Comentario (obligatorio)"
            value={denyComment}
            onChange={(e) => setDenyComment(e.target.value)}
            placeholder="Explica por qué se deniega esta solicitud…"
            required
          />
          <Button type="submit" isLoading={isResponding} variant="danger">
            Confirmar denegación
          </Button>
        </form>
      </Modal>
    </div>
  );
}
