import { apiClient } from '@/lib/api/client';
import type { DashboardSummary } from '@/types';

export const dashboardApi = {
  async summary(): Promise<DashboardSummary> {
    const { data } = await apiClient.get<DashboardSummary>('/dashboard/summary');

    return data;
  },
};
