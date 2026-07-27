'use client';

import { SimpleResourceManager } from '@/components/inventory/SimpleResourceManager';
import { categoriesApi } from '@/lib/api/categories';

export default function CategoriesPage() {
  return (
    <SimpleResourceManager
      title="Categorías"
      singular="Categoría"
      api={categoriesApi}
      extraColumn={{
        header: 'Artículos',
        render: (category) => category.items_count ?? 0,
      }}
    />
  );
}
