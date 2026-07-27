import { createCrudApi } from '@/lib/api/resource';
import type { Supplier } from '@/types';

export interface SupplierPayload {
  name: string;
  contact_name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
}

export const suppliersApi = createCrudApi<Supplier, SupplierPayload>('/suppliers');
