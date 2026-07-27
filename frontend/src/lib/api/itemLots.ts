import { createCrudApi } from '@/lib/api/resource';
import type { ItemLot } from '@/types';

export interface ItemLotPayload {
  item_id?: string;
  lot_code?: string;
  quantity?: number;
  supplier_id?: string | null;
  received_at?: string | null;
  expires_at?: string | null;
  unit_cost?: number;
  current_holder_id?: string | null;
  bin_location?: string | null;
}

export const itemLotsApi = createCrudApi<ItemLot, ItemLotPayload>('/item-lots');
