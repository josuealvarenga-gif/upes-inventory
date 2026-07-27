import { apiClient } from '@/lib/api/client';
import type { MovementSubtype, MovementType, PaginatedResponse, StockMovement } from '@/types';

export interface StockMovementPayload {
  item_id: string;
  type: MovementType;
  subtype?: MovementSubtype | null;
  quantity: number;
  note?: string | null;
  supplier_id?: string | null;
  invoice_number?: string | null;
  purchase_order_number?: string | null;
  lot_id?: string | null;
  serial_id?: string | null;
  holder_id?: string | null;
  technician_id?: string | null;
  crew_id?: string | null;
  vehicle_id?: string | null;
  project_id?: string | null;
  work_order_id?: string | null;
  client_id?: string | null;
}

export interface StockMovementListParams {
  item_id?: string;
  type?: MovementType;
  subtype?: MovementSubtype;
  holder_id?: string;
  technician_id?: string;
  vehicle_id?: string;
  project_id?: string;
  user_id?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
}

export const stockMovementsApi = {
  async list(params: StockMovementListParams = {}): Promise<PaginatedResponse<StockMovement>> {
    const { data } = await apiClient.get<PaginatedResponse<StockMovement>>('/stock-movements', { params });

    return data;
  },

  async kardex(
    itemId: string,
    params: { date_from?: string; date_to?: string; holder_id?: string; page?: number } = {}
  ): Promise<PaginatedResponse<StockMovement>> {
    const { data } = await apiClient.get<PaginatedResponse<StockMovement>>(`/items/${itemId}/kardex`, { params });

    return data;
  },

  async create(payload: StockMovementPayload): Promise<StockMovement> {
    const { data } = await apiClient.post<{ data: StockMovement }>('/stock-movements', payload);

    return data.data;
  },
};
