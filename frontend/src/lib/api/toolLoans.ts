import { apiClient } from '@/lib/api/client';
import type { PaginatedResponse, ToolLoan } from '@/types';

export interface ToolLoanPayload {
  item_id: string;
  serial_id?: string | null;
  technician_id: string;
  expected_return_at: string;
}

export const toolLoansApi = {
  async list(params: { technician_id?: string; status?: string; page?: number } = {}): Promise<PaginatedResponse<ToolLoan>> {
    const { data } = await apiClient.get<PaginatedResponse<ToolLoan>>('/tool-loans', { params });

    return data;
  },

  async create(payload: ToolLoanPayload): Promise<ToolLoan> {
    const { data } = await apiClient.post<{ data: ToolLoan }>('/tool-loans', payload);

    return data.data;
  },

  async returnLoan(id: string): Promise<ToolLoan> {
    const { data } = await apiClient.post<{ data: ToolLoan }>(`/tool-loans/${id}/return`, {});

    return data.data;
  },
};
