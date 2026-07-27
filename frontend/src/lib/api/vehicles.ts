import { createCrudApi } from '@/lib/api/resource';
import type { Vehicle } from '@/types';

export interface VehiclePayload {
  plate: string;
  brand?: string | null;
  model?: string | null;
  assigned_technician_id?: string | null;
  is_active?: boolean;
}

export const vehiclesApi = createCrudApi<Vehicle, VehiclePayload>('/vehicles');
