import { createCrudApi } from '@/lib/api/resource';
import type { Client } from '@/types';

export interface ClientPayload {
  name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
}

export const clientsApi = createCrudApi<Client, ClientPayload>('/clients');
