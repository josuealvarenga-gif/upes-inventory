import { apiClient } from '@/lib/api/client';
import type { AppNotification, PaginatedResponse } from '@/types';

export const notificationsApi = {
  async list(params: { is_read?: boolean; page?: number; per_page?: number } = {}): Promise<
    PaginatedResponse<AppNotification>
  > {
    const { data } = await apiClient.get<PaginatedResponse<AppNotification>>('/notifications', { params });

    return data;
  },

  async unreadCount(): Promise<number> {
    const { data } = await apiClient.get<{ count: number }>('/notifications/unread-count');

    return data.count;
  },

  async markAsRead(id: string): Promise<AppNotification> {
    const { data } = await apiClient.put<{ data: AppNotification }>(`/notifications/${id}/read`, {});

    return data.data;
  },
};
