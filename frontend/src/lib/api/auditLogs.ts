import { apiClient } from '@/lib/api/client';
import type { AuditLogDetail, AuditLog, PaginatedResponse } from '@/types';

export interface AuditLogFilters {
  page?: number;
  per_page?: number;
  user_id?: string;
  action?: string;
  auditable_type?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
}

export const auditLogsApi = {
  async list(params: AuditLogFilters = {}): Promise<PaginatedResponse<AuditLog>> {
    const { data } = await apiClient.get<PaginatedResponse<AuditLog>>('/audit-logs', { params });

    return data;
  },

  async get(id: string): Promise<AuditLogDetail> {
    const { data } = await apiClient.get<{ data: AuditLogDetail }>(`/audit-logs/${id}`);

    return data.data;
  },

  async modules(): Promise<string[]> {
    const { data } = await apiClient.get<{ modules: string[] }>('/audit-logs/modules');

    return data.modules;
  },

  async export(params: Omit<AuditLogFilters, 'page' | 'per_page'>): Promise<Blob> {
    const { data } = await apiClient.get<Blob>('/audit-logs/export', { params, responseType: 'blob' });

    return data;
  },
};
