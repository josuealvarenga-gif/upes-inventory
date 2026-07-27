import { apiClient } from '@/lib/api/client';
import { createCrudApi } from '@/lib/api/resource';
import type { WarrantyClaim, WarrantyClaimStatus } from '@/types';

export interface WarrantyClaimPayload {
  item_serial_id: string;
  reported_at: string;
  supplier_id?: string | null;
  notes?: string | null;
}

export interface ResolveWarrantyClaimPayload {
  status: Extract<WarrantyClaimStatus, 'reemplazado' | 'reparado' | 'rechazado'>;
  replacement_serial_id?: string | null;
}

export const warrantyClaimsApi = {
  ...createCrudApi<WarrantyClaim, WarrantyClaimPayload>('/warranty-claims'),

  async resolve(id: string, payload: ResolveWarrantyClaimPayload): Promise<WarrantyClaim> {
    const { data } = await apiClient.put<{ data: WarrantyClaim }>(`/warranty-claims/${id}/resolve`, payload);

    return data.data;
  },
};
