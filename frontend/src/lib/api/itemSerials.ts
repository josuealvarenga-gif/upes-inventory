import { apiClient } from '@/lib/api/client';
import { createCrudApi } from '@/lib/api/resource';
import type { ItemSerial, StockMovement, Transfer } from '@/types';

export interface ItemSerialPayload {
  item_id?: string;
  serial_number?: string;
  purchase_date?: string | null;
  supplier_id?: string | null;
  current_holder_id?: string | null;
  client_id?: string | null;
  technician_id?: string | null;
  installation_address?: string | null;
  warranty_expires_at?: string | null;
  bin_location?: string | null;
  status?: string;
}

export const itemSerialsApi = {
  ...createCrudApi<ItemSerial, ItemSerialPayload>('/item-serials'),

  async traceability(id: string): Promise<{ serial: ItemSerial; movements: StockMovement[]; transfers: Transfer[] }> {
    const { data } = await apiClient.get(`/item-serials/${id}/traceability`);

    return {
      serial: data.serial.data,
      movements: data.movements.data,
      transfers: data.transfers.data,
    };
  },
};
