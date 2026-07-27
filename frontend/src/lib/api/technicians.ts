import { createCrudApi } from '@/lib/api/resource';
import type { Technician } from '@/types';

export interface TechnicianPayload {
  user_id?: string | null;
  crew_id?: string | null;
  name: string;
  phone?: string | null;
  is_active?: boolean;
}

export const techniciansApi = createCrudApi<Technician, TechnicianPayload>('/technicians');
