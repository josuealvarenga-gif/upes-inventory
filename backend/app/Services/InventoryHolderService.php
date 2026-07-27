<?php

namespace App\Services;

use App\Models\InventoryHolder;
use Illuminate\Database\Eloquent\Collection;

class InventoryHolderService
{
    public function all(array $filters = []): Collection
    {
        return InventoryHolder::query()
            ->with(['location', 'vehicle', 'technician', 'project'])
            ->withCount(['serials', 'lots'])
            ->when($filters['holder_type'] ?? null, fn ($q, $type) => $q->where('holder_type', $type))
            ->get();
    }

    public function find(string $id): InventoryHolder
    {
        return InventoryHolder::query()
            ->with([
                'location', 'vehicle', 'technician', 'project',
                'serials.item', 'lots.item',
            ])
            ->findOrFail($id);
    }
}
