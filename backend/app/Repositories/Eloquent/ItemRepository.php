<?php

namespace App\Repositories\Eloquent;

use App\Models\Item;
use App\Repositories\Contracts\ItemRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ItemRepository implements ItemRepositoryInterface
{
    public function paginate(int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        return $this->baseQuery($filters)
            ->orderBy('name')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function findOrFail(string $id): Item
    {
        return Item::with(['category', 'location', 'supplier'])->findOrFail($id);
    }

    public function create(array $data): Item
    {
        $item = Item::create($data);

        return $item->refresh()->load(['category', 'location', 'supplier']);
    }

    public function update(string $id, array $data): Item
    {
        $item = Item::findOrFail($id);
        $item->update($data);

        return $item->refresh()->load(['category', 'location', 'supplier']);
    }

    public function delete(string $id): void
    {
        Item::findOrFail($id)->delete();
    }

    public function countLowStock(): int
    {
        return Item::query()
            ->whereColumn('quantity', '<=', 'min_stock')
            ->where('is_active', true)
            ->count();
    }

    private function baseQuery(array $filters): Builder
    {
        return Item::query()
            ->with(['category', 'location', 'supplier'])
            ->when($filters['search'] ?? null, function (Builder $query, string $search) {
                $query->where(function (Builder $q) use ($search) {
                    $q->where('name', 'ilike', "%{$search}%")
                        ->orWhere('sku', 'ilike', "%{$search}%")
                        ->orWhere('barcode', 'ilike', "%{$search}%");
                });
            })
            ->when($filters['category_id'] ?? null, fn (Builder $q, $categoryId) => $q->where('category_id', $categoryId))
            ->when($filters['location_id'] ?? null, fn (Builder $q, $locationId) => $q->where('location_id', $locationId))
            ->when($filters['supplier_id'] ?? null, fn (Builder $q, $supplierId) => $q->where('supplier_id', $supplierId))
            ->when($filters['type'] ?? null, fn (Builder $q, $type) => $q->where('type', $type))
            ->when(
                array_key_exists('low_stock', $filters) && $filters['low_stock'],
                fn (Builder $q) => $q->whereColumn('quantity', '<=', 'min_stock')
            );
    }
}
