import { apiClient } from '@/lib/api/client';
import { createCrudApi } from '@/lib/api/resource';
import type { PaginatedResponse, TechnicianVisit, TechnicianVisitStatus, VisitType } from '@/types';

export interface TechnicianVisitPayload {
  technician_id?: string | null;
  client_id?: string | null;
  address?: string | null;
  visit_type: VisitType;
  scheduled_at: string;
  notes?: string | null;
  status?: TechnicianVisitStatus;
}

export interface TechnicianVisitFilters {
  date_from?: string;
  date_to?: string;
  status?: string;
  technician_id?: string;
  per_page?: number;
  page?: number;
}

export const technicianVisitsApi = {
  ...createCrudApi<TechnicianVisit, TechnicianVisitPayload>('/technician-visits'),

  async list(params: TechnicianVisitFilters = {}): Promise<PaginatedResponse<TechnicianVisit>> {
    const { data } = await apiClient.get<PaginatedResponse<TechnicianVisit>>('/technician-visits', { params });

    return data;
  },

  async update(id: string, payload: Partial<TechnicianVisitPayload>): Promise<TechnicianVisit> {
    const { data } = await apiClient.put<{ data: TechnicianVisit }>(`/technician-visits/${id}`, payload);

    return data.data;
  },
};
