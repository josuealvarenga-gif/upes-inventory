import { apiClient } from '@/lib/api/client';
import type { PaginatedResponse, PhysicalCount } from '@/types';

export interface PhysicalCountPayload {
  code?: string;
  count_type: string;
  holder_id?: string | null;
  items: { item_id: string; serial_id?: string | null; lot_id?: string | null; expected_quantity: number; counted_quantity: number }[];
}

export const physicalCountsApi = {
  async list(params: { page?: number } = {}): Promise<PaginatedResponse<PhysicalCount>> {
    const { data } = await apiClient.get<PaginatedResponse<PhysicalCount>>('/physical-counts', { params });

    return data;
  },

  async get(id: string): Promise<PhysicalCount> {
    const { data } = await apiClient.get<{ data: PhysicalCount }>(`/physical-counts/${id}`);

    return data.data;
  },

  async create(payload: PhysicalCountPayload): Promise<PhysicalCount> {
    const { data } = await apiClient.post<{ data: PhysicalCount }>('/physical-counts', payload);

    return data.data;
  },

  async complete(id: string): Promise<PhysicalCount> {
    const { data } = await apiClient.post<{ data: PhysicalCount }>(`/physical-counts/${id}/complete`, {});

    return data.data;
  },
};
