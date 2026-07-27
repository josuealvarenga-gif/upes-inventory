import { apiClient } from '@/lib/api/client';

export interface ReportColumn {
  key: string;
  label: string;
}

export interface ReportResult {
  report: string;
  columns: ReportColumn[];
  data: Record<string, unknown>[];
}

export const reportsApi = {
  async list(): Promise<string[]> {
    const { data } = await apiClient.get<{ reports: string[] }>('/reports');

    return data.reports;
  },

  async run(report: string, params: { date_from?: string; date_to?: string } = {}): Promise<ReportResult> {
    const { data } = await apiClient.get<ReportResult>(`/reports/${report}`, { params });

    return data;
  },

  async export(report: string, params: { date_from?: string; date_to?: string } = {}): Promise<Blob> {
    const { data } = await apiClient.get<Blob>(`/reports/${report}/export`, { params, responseType: 'blob' });

    return data;
  },

  async dailySummary(date: string): Promise<Blob> {
    const { data } = await apiClient.get<Blob>('/reports/daily-summary', { params: { date }, responseType: 'blob' });

    return data;
  },
};
