<?php

namespace App\Services;

use App\Models\ItemLot;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ItemLotService
{
    private const RELATIONS = ['item', 'supplier', 'currentHolder.location', 'currentHolder.vehicle', 'currentHolder.technician', 'currentHolder.project'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return ItemLot::query()
            ->with(self::RELATIONS)
            ->when($filters['item_id'] ?? null, fn (Builder $q, $v) => $q->where('item_id', $v))
            ->when($filters['current_holder_id'] ?? null, fn (Builder $q, $v) => $q->where('current_holder_id', $v))
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('lot_code', 'ilike', "%{$search}%"))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): ItemLot
    {
        return ItemLot::with(self::RELATIONS)->findOrFail($id);
    }

    public function create(array $data): ItemLot
    {
        return ItemLot::create($data)->fresh(self::RELATIONS);
    }

    public function update(string $id, array $data): ItemLot
    {
        $lot = ItemLot::findOrFail($id);
        $lot->update($data);

        return $lot->fresh(self::RELATIONS);
    }
}
