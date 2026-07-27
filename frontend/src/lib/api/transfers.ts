import { apiClient } from '@/lib/api/client';
import type { PaginatedResponse, Transfer } from '@/types';

export interface TransferPayload {
  item_id: string;
  from_holder_id: string;
  to_holder_id: string;
  serial_id?: string | null;
  lot_id?: string | null;
  quantity?: number | null;
}

export const transfersApi = {
  async list(
    params: { item_id?: string; from_holder_id?: string; to_holder_id?: string; page?: number } = {}
  ): Promise<PaginatedResponse<Transfer>> {
    const { data } = await apiClient.get<PaginatedResponse<Transfer>>('/transfers', { params });

    return data;
  },

  async create(payload: TransferPayload): Promise<Transfer> {
    const { data } = await apiClient.post<{ data: Transfer }>('/transfers', payload);

    return data.data;
  },
};
