import { apiClient } from '@/lib/api/client';
import { createCrudApi } from '@/lib/api/resource';
import type { WorkOrder, WorkOrderStatus } from '@/types';

export interface WorkOrderPayload {
  number: string;
  client_id?: string | null;
  address?: string | null;
  service_type?: string | null;
  status?: WorkOrderStatus;
  scheduled_date?: string | null;
}

export interface CloseWorkOrderPayload {
  materials_used?: {
    item_id: string;
    quantity: number;
    holder_id: string;
    lot_id?: string | null;
    serial_id?: string | null;
  }[];
}

export const workOrdersApi = {
  ...createCrudApi<WorkOrder, WorkOrderPayload>('/work-orders'),

  async close(id: string, payload: CloseWorkOrderPayload): Promise<WorkOrder> {
    const { data } = await apiClient.post<{ data: WorkOrder }>(`/work-orders/${id}/close`, payload);

    return data.data;
  },
};
