import { createCrudApi } from '@/lib/api/resource';
import type { Location } from '@/types';

export interface LocationPayload {
  name: string;
  description?: string | null;
}

export const locationsApi = createCrudApi<Location, LocationPayload>('/locations');
