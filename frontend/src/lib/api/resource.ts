import { apiClient } from '@/lib/api/client';
import type { PaginatedResponse } from '@/types';

export function createCrudApi<T, TPayload = Partial<T>>(basePath: string) {
  return {
    async list(params: Record<string, string | number | boolean | undefined> = {}): Promise<PaginatedResponse<T>> {
      const { data } = await apiClient.get<PaginatedResponse<T>>(basePath, { params });

      return data;
    },

    async get(id: string): Promise<T> {
      const { data } = await apiClient.get<{ data: T }>(`${basePath}/${id}`);

      return data.data;
    },

    async create(payload: TPayload): Promise<T> {
      const { data } = await apiClient.post<{ data: T }>(basePath, payload);

      return data.data;
    },

    async update(id: string, payload: TPayload): Promise<T> {
      const { data } = await apiClient.put<{ data: T }>(`${basePath}/${id}`, payload);

      return data.data;
    },

    async remove(id: string): Promise<void> {
      await apiClient.delete(`${basePath}/${id}`);
    },
  };
}
