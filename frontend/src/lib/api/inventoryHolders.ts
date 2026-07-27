import { apiClient } from '@/lib/api/client';
import type { HolderType, InventoryHolder, ItemLot, ItemSerial } from '@/types';

export const inventoryHoldersApi = {
  async list(params: { holder_type?: HolderType } = {}): Promise<InventoryHolder[]> {
    const { data } = await apiClient.get<{ data: InventoryHolder[] }>('/inventory-holders', { params });

    return data.data;
  },

  async get(id: string): Promise<{ holder: InventoryHolder; serials: ItemSerial[]; lots: ItemLot[] }> {
    const { data } = await apiClient.get(`/inventory-holders/${id}`);

    return { holder: data.data, serials: data.serials.data, lots: data.lots.data };
  },
};
