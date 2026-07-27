import { apiClient } from '@/lib/api/client';
import type { Alert, PaginatedResponse } from '@/types';

export const alertsApi = {
  async list(params: { type?: string; is_read?: boolean; page?: number; per_page?: number } = {}): Promise<PaginatedResponse<Alert>> {
    const { data } = await apiClient.get<PaginatedResponse<Alert>>('/alerts', { params });

    return data;
  },

  async unreadCount(): Promise<number> {
    const { data } = await apiClient.get<{ count: number }>('/alerts/unread-count');

    return data.count;
  },

  async markAsRead(id: string): Promise<Alert> {
    const { data } = await apiClient.put<{ data: Alert }>(`/alerts/${id}/read`, {});

    return data.data;
  },
};
