import { apiClient } from '@/lib/api/client';
import type { PaginatedResponse } from '@/types';

export type DatabaseTable = 'users' | 'categories' | 'locations' | 'suppliers' | 'items' | 'stock_movements';

export interface DatabaseOverviewParams {
  table: DatabaseTable;
  page?: number;
  per_page?: number;
  search?: string;
  date_from?: string;
  date_to?: string;
  sort_by?: string;
  sort_dir?: 'asc' | 'desc';
  role?: string;
  category_id?: string;
  location_id?: string;
  supplier_id?: string;
  low_stock?: boolean;
  type?: string;
  user_id?: string;
  item_id?: string;
}

export const databaseOverviewApi = {
  async list<T = unknown>(params: DatabaseOverviewParams): Promise<PaginatedResponse<T>> {
    const { data } = await apiClient.get<PaginatedResponse<T>>('/admin/database-overview', { params });

    return data;
  },

  async export(params: Omit<DatabaseOverviewParams, 'page' | 'per_page'>): Promise<Blob> {
    const { data } = await apiClient.get<Blob>('/admin/database-overview/export', {
      params,
      responseType: 'blob',
    });

    return data;
  },
};
