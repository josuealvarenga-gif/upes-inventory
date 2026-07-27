import { createCrudApi } from '@/lib/api/resource';
import type { Category } from '@/types';

export interface CategoryPayload {
  name: string;
  description?: string | null;
}

export const categoriesApi = createCrudApi<Category, CategoryPayload>('/categories');
