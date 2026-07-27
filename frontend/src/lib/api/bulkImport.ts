import { apiClient } from '@/lib/api/client';
import type {
  BulkImport,
  BulkImportManualResult,
  BulkImportPreviewResult,
  BulkImportType,
  PaginatedResponse,
} from '@/types';

export const bulkImportApi = {
  async downloadTemplate(type: BulkImportType): Promise<Blob> {
    const { data } = await apiClient.get<Blob>(`/bulk-import/template/${type}`, { responseType: 'blob' });

    return data;
  },

  async preview(type: BulkImportType, file: File): Promise<BulkImportPreviewResult> {
    const form = new FormData();
    form.append('file', file);

    const { data } = await apiClient.post<BulkImportPreviewResult>(`/bulk-import/${type}/preview`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return data;
  },

  async confirm(type: BulkImportType, bulkImportId: string): Promise<BulkImport> {
    const { data } = await apiClient.post<{ data: BulkImport }>(`/bulk-import/${type}/confirm`, {
      bulk_import_id: bulkImportId,
    });

    return data.data;
  },

  async manual(type: BulkImportType, records: Record<string, unknown>[]): Promise<BulkImportManualResult> {
    const { data } = await apiClient.post<BulkImportManualResult>(`/bulk-import/${type}/manual`, { records });

    return data;
  },

  async history(params: { type?: BulkImportType; page?: number; per_page?: number } = {}): Promise<
    PaginatedResponse<BulkImport>
  > {
    const { data } = await apiClient.get<PaginatedResponse<BulkImport>>('/bulk-imports', { params });

    return data;
  },

  async downloadErrors(bulkImportId: string): Promise<Blob> {
    const { data } = await apiClient.get<Blob>(`/bulk-imports/${bulkImportId}/errors`, { responseType: 'blob' });

    return data;
  },
};
