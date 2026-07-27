'use client';

import { useState } from 'react';
import { Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { extractErrorMessage } from '@/lib/api/client';
import { techniciansApi } from '@/lib/api/technicians';
import type { Technician } from '@/types';

interface CrewMembersButtonProps {
  crewId: string;
  crewName: string;
  count: number;
}

// Técnicos/miembros de cuadrilla are linked to Users (sub-rol operativo) rather
// than registered here separately — this lets the Cuadrillas module show who's
// actually assigned without duplicating any data-entry step.
export function CrewMembersButton({ crewId, crewName, count }: CrewMembersButtonProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [members, setMembers] = useState<Technician[]>([]);

  async function handleOpen() {
    setOpen(true);
    setIsLoading(true);
    try {
      const res = await techniciansApi.list({ crew_id: crewId, per_page: 100 });
      setMembers(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={handleOpen}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-gray-600 hover:bg-gray-100 hover:text-primary-600"
      >
        <Users className="h-3.5 w-3.5" />
        {count}
      </button>

      <Modal open={open} title={`Miembros — ${crewName}`} onClose={() => setOpen(false)}>
        {isLoading ? (
          <Spinner />
        ) : members.length === 0 ? (
          <EmptyState message="Esta cuadrilla no tiene miembros asignados." />
        ) : (
          <ul className="flex flex-col divide-y divide-gray-100">
            {members.map((member) => (
              <li key={member.id} className="flex items-center justify-between py-2 text-sm">
                <div>
                  <p className="font-medium text-gray-800">{member.name}</p>
                  <p className="text-xs text-gray-500">{member.phone ?? 'Sin teléfono'}</p>
                </div>
                <span
                  className={
                    member.is_active
                      ? 'rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700'
                      : 'rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600'
                  }
                >
                  {member.is_active ? 'Activo' : 'Inactivo'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Modal>
    </>
  );
}
