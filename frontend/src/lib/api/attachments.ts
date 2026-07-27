import { apiClient } from '@/lib/api/client';

export type AttachableType =
  | 'stock_movement'
  | 'purchase_order'
  | 'physical_count_item'
  | 'transfer'
  | 'work_order'
  | 'supplier'
  | 'resource_request';

export interface Attachment {
  id: string;
  attachable_type: AttachableType;
  attachable_id: string;
  file_path: string;
  file_name: string;
  mime_type: string | null;
  size: number | null;
  url: string;
  uploaded_by: string | null;
  uploader?: { id: string; name: string } | null;
  created_at: string;
}

export const attachmentsApi = {
  async list(attachableType: AttachableType, attachableId: string): Promise<Attachment[]> {
    const { data } = await apiClient.get<{ data: Attachment[] }>('/attachments', {
      params: { attachable_type: attachableType, attachable_id: attachableId },
    });

    return data.data;
  },

  async upload(attachableType: AttachableType, attachableId: string, file: File): Promise<Attachment> {
    const form = new FormData();
    form.append('attachable_type', attachableType);
    form.append('attachable_id', attachableId);
    form.append('file', file);

    const { data } = await apiClient.post<{ data: Attachment }>('/attachments', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return data.data;
  },

  async download(id: string, fileName: string): Promise<void> {
    const { data } = await apiClient.get(`/attachments/${id}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(data as Blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/attachments/${id}`);
  },
};
