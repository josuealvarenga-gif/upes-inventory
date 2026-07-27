import { createCrudApi } from '@/lib/api/resource';
import type { Crew } from '@/types';

export interface CrewPayload {
  name: string;
  description?: string | null;
}

export const crewsApi = createCrudApi<Crew, CrewPayload>('/crews');
