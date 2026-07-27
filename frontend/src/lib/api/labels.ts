import { apiClient } from '@/lib/api/client';

export interface BatchLabelItem {
  type: 'serial' | 'lot';
  id: string;
  format: 'qrcode' | 'barcode';
}

export interface BatchLabelResult extends BatchLabelItem {
  data_uri: string;
}

export interface ResolvedProductCode {
  type: 'serial' | 'lot' | 'item';
  id: string;
  code: string;
  label: string;
}

async function fetchImageUrl(path: string): Promise<string> {
  const { data } = await apiClient.get(path, { responseType: 'blob' });

  return URL.createObjectURL(data as Blob);
}

export const labelsApi = {
  serialQrCode: (id: string) => fetchImageUrl(`/item-serials/${id}/qrcode`),
  serialBarcode: (id: string) => fetchImageUrl(`/item-serials/${id}/barcode`),
  lotQrCode: (id: string) => fetchImageUrl(`/item-lots/${id}/qrcode`),
  lotBarcode: (id: string) => fetchImageUrl(`/item-lots/${id}/barcode`),

  async batch(items: BatchLabelItem[]): Promise<BatchLabelResult[]> {
    const { data } = await apiClient.post<{ labels: BatchLabelResult[] }>('/labels/batch', { items });

    return data.labels;
  },

  async resolveProductCode(code: string): Promise<ResolvedProductCode> {
    const { data } = await apiClient.get<ResolvedProductCode>(`/products/${encodeURIComponent(code)}/resolve`);

    return data;
  },

  productQrCode: (code: string) => fetchImageUrl(`/products/${encodeURIComponent(code)}/qrcode`),
  productBarcode: (code: string) => fetchImageUrl(`/products/${encodeURIComponent(code)}/barcode`),
};
