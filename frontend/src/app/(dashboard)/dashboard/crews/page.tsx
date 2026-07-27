'use client';

import { SimpleResourceManager } from '@/components/inventory/SimpleResourceManager';
import { CrewMembersButton } from '@/components/organization/CrewMembersButton';
import { crewsApi } from '@/lib/api/crews';

export default function CrewsPage() {
  return (
    <SimpleResourceManager
      title="Cuadrillas"
      singular="Cuadrilla"
      api={crewsApi}
      extraColumn={{
        header: 'Miembros',
        render: (crew) => (
          <CrewMembersButton crewId={crew.id} crewName={crew.name} count={crew.technicians_count ?? 0} />
        ),
      }}
    />
  );
}
