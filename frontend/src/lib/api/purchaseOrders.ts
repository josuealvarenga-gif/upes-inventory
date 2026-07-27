import { apiClient } from '@/lib/api/client';
import { createCrudApi } from '@/lib/api/resource';
import type { PurchaseOrder } from '@/types';

export interface PurchaseOrderPayload {
  number: string;
  supplier_id: string;
  status?: string;
  ordered_at?: string | null;
  expected_at?: string | null;
  items: { item_id: string; quantity_ordered: number; unit_price: number }[];
}

export interface ReceivePurchaseOrderPayload {
  items: { purchase_order_item_id: string; quantity_received: number }[];
  invoice_number?: string | null;
  lot_codes_by_item?: Record<string, string>;
}

export const purchaseOrdersApi = {
  ...createCrudApi<PurchaseOrder, PurchaseOrderPayload>('/purchase-orders'),

  async receive(id: string, payload: ReceivePurchaseOrderPayload): Promise<PurchaseOrder> {
    const { data } = await apiClient.post<{ data: PurchaseOrder }>(`/purchase-orders/${id}/receive`, payload);

    return data.data;
  },
};
