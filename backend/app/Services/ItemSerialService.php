<?php

namespace App\Services;

use App\Models\ItemSerial;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ItemSerialService
{
    private const RELATIONS = ['item', 'supplier', 'client', 'technician', 'currentHolder.location', 'currentHolder.vehicle', 'currentHolder.technician', 'currentHolder.project'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return ItemSerial::query()
            ->with(self::RELATIONS)
            ->when($filters['item_id'] ?? null, fn (Builder $q, $v) => $q->where('item_id', $v))
            ->when($filters['status'] ?? null, fn (Builder $q, $v) => $q->where('status', $v))
            ->when($filters['current_holder_id'] ?? null, fn (Builder $q, $v) => $q->where('current_holder_id', $v))
            ->when($filters['client_id'] ?? null, fn (Builder $q, $v) => $q->where('client_id', $v))
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('serial_number', 'ilike', "%{$search}%"))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): ItemSerial
    {
        return ItemSerial::with(self::RELATIONS)->findOrFail($id);
    }

    /**
     * Full traceability: entry through every transfer/movement to its current state.
     */
    public function traceability(string $id): array
    {
        $serial = $this->find($id);

        $movements = $serial->movements()->with(['item', 'user', 'holder'])->oldest('created_at')->get();
        $transfers = $serial->transfers()->with(['fromHolder', 'toHolder', 'user'])->oldest('transferred_at')->get();

        return ['serial' => $serial, 'movements' => $movements, 'transfers' => $transfers];
    }

    public function create(array $data): ItemSerial
    {
        return ItemSerial::create($data)->fresh(self::RELATIONS);
    }

    public function update(string $id, array $data): ItemSerial
    {
        $serial = ItemSerial::findOrFail($id);
        $serial->update($data);

        return $serial->fresh(self::RELATIONS);
    }
}
