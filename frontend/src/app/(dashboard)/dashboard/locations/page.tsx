'use client';

import { SimpleResourceManager } from '@/components/inventory/SimpleResourceManager';
import { locationsApi } from '@/lib/api/locations';

export default function LocationsPage() {
  return <SimpleResourceManager title="Ubicaciones" singular="Ubicación" api={locationsApi} />;
}
