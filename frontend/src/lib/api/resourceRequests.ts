import { apiClient } from '@/lib/api/client';
import type { PaginatedResponse, ResourceRequest, ResourceRequestStatus } from '@/types';

export interface ResourceRequestPayload {
  reason: string;
  items: { item_id: string; quantity: number }[];
}

export const resourceRequestsApi = {
  async list(params: { status?: ResourceRequestStatus; page?: number; per_page?: number } = {}): Promise<
    PaginatedResponse<ResourceRequest>
  > {
    const { data } = await apiClient.get<PaginatedResponse<ResourceRequest>>('/resource-requests', { params });

    return data;
  },

  async get(id: string): Promise<ResourceRequest> {
    const { data } = await apiClient.get<{ data: ResourceRequest }>(`/resource-requests/${id}`);

    return data.data;
  },

  async create(payload: ResourceRequestPayload): Promise<ResourceRequest> {
    const { data } = await apiClient.post<{ data: ResourceRequest }>('/resource-requests', payload);

    return data.data;
  },

  async approve(id: string): Promise<ResourceRequest> {
    const { data } = await apiClient.put<{ data: ResourceRequest }>(`/resource-requests/${id}/approve`, {});

    return data.data;
  },

  async deny(id: string, comment: string): Promise<ResourceRequest> {
    const { data } = await apiClient.put<{ data: ResourceRequest }>(`/resource-requests/${id}/deny`, { comment });

    return data.data;
  },

  async downloadPdf(id: string): Promise<Blob> {
    const { data } = await apiClient.get<Blob>(`/resource-requests/${id}/pdf`, { responseType: 'blob' });

    return data;
  },
};
