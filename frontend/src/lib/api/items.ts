import { createCrudApi } from '@/lib/api/resource';
import type { Item, ProductType } from '@/types';

export interface ItemPayload {
  sku: string;
  barcode?: string | null;
  name: string;
  brand?: string | null;
  model?: string | null;
  description?: string | null;
  image_path?: string | null;
  category_id: string;
  location_id: string;
  supplier_id?: string | null;
  type: ProductType;
  unit?: string;
  purchase_unit?: string | null;
  purchase_to_base_factor?: number;
  quantity?: number;
  min_stock?: number;
  max_stock?: number | null;
  reorder_point?: number | null;
  unit_price?: number;
  warranty_months?: number | null;
  estimated_lifetime_months?: number | null;
  bin_location?: string | null;
  is_active?: boolean;
}

export const itemsApi = createCrudApi<Item, ItemPayload>('/items');
