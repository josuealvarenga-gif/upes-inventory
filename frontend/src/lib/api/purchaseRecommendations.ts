import { apiClient } from '@/lib/api/client';
import type { PurchaseRecommendation } from '@/types';

export const purchaseRecommendationsApi = {
  async list(): Promise<PurchaseRecommendation[]> {
    const { data } = await apiClient.get<{ data: PurchaseRecommendation[] }>('/purchase-recommendations');

    return data.data;
  },
};
