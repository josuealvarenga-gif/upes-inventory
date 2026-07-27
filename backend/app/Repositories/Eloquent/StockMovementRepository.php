<?php

namespace App\Repositories\Eloquent;

use App\Models\StockMovement;
use App\Repositories\Contracts\StockMovementRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class StockMovementRepository implements StockMovementRepositoryInterface
{
    private const RELATIONS = [
        'item', 'user', 'supplier', 'lot', 'serial', 'holder.location', 'holder.vehicle',
        'holder.technician', 'holder.project', 'technician', 'crew', 'vehicle', 'project',
        'workOrder', 'client', 'purchaseOrder',
    ];

    public function paginate(int $perPage = 15, array $filters = []): LengthAwarePaginator
    {
        return $this->baseQuery($filters)
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function kardex(string $itemId, array $filters, int $perPage): LengthAwarePaginator
    {
        $filters['item_id'] = $itemId;

        return $this->baseQuery($filters)
            ->oldest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function create(array $data): StockMovement
    {
        $movement = StockMovement::create($data);

        return $movement->refresh()->load(self::RELATIONS);
    }

    private function baseQuery(array $filters): Builder
    {
        return StockMovement::query()
            ->with(self::RELATIONS)
            ->when($filters['item_id'] ?? null, fn (Builder $q, $itemId) => $q->where('item_id', $itemId))
            ->when($filters['type'] ?? null, fn (Builder $q, $type) => $q->where('type', $type))
            ->when($filters['subtype'] ?? null, fn (Builder $q, $subtype) => $q->where('subtype', $subtype))
            ->when($filters['holder_id'] ?? null, fn (Builder $q, $holderId) => $q->where('holder_id', $holderId))
            ->when($filters['technician_id'] ?? null, fn (Builder $q, $v) => $q->where('technician_id', $v))
            ->when($filters['vehicle_id'] ?? null, fn (Builder $q, $v) => $q->where('vehicle_id', $v))
            ->when($filters['project_id'] ?? null, fn (Builder $q, $v) => $q->where('project_id', $v))
            ->when($filters['user_id'] ?? null, fn (Builder $q, $v) => $q->where('user_id', $v))
            ->when($filters['date_from'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '<=', $date));
    }
}
