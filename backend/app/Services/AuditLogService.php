<?php

namespace App\Services;

use App\Models\Attachment;
use App\Models\AuditLog;
use App\Models\Client;
use App\Models\Item;
use App\Models\ItemLot;
use App\Models\ItemSerial;
use App\Models\PhysicalCount;
use App\Models\PurchaseOrder;
use App\Models\RolePermission;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\Transfer;
use App\Models\User;
use App\Models\WorkOrder;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class AuditLogService
{
    public const MODEL_ALIASES = [
        'item' => Item::class,
        'item_serial' => ItemSerial::class,
        'item_lot' => ItemLot::class,
        'stock_movement' => StockMovement::class,
        'transfer' => Transfer::class,
        'user' => User::class,
        'purchase_order' => PurchaseOrder::class,
        'physical_count' => PhysicalCount::class,
        'supplier' => Supplier::class,
        'client' => Client::class,
        'role_permission' => RolePermission::class,
        'attachment' => Attachment::class,
        'work_order' => WorkOrder::class,
    ];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return $this->query($filters)
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): AuditLog
    {
        return AuditLog::query()->with('user')->findOrFail($id);
    }

    public function moduleOptions(): array
    {
        return array_keys(self::MODEL_ALIASES);
    }

    public function filteredQuery(array $filters): Builder
    {
        return $this->query($filters)->with('user')->orderBy('created_at', 'desc');
    }

    private function query(array $filters): Builder
    {
        return AuditLog::query()
            ->when($filters['user_id'] ?? null, fn (Builder $q, $userId) => $q->where('user_id', $userId))
            ->when($filters['action'] ?? null, fn (Builder $q, $action) => $q->where('action', $action))
            ->when(
                $filters['auditable_type'] ?? null,
                fn (Builder $q, $alias) => $q->where('auditable_type', self::MODEL_ALIASES[$alias] ?? $alias)
            )
            ->when($filters['date_from'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '<=', $date))
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where(
                fn (Builder $q) => $q
                    ->whereRaw('old_values::text ILIKE ?', ["%{$search}%"])
                    ->orWhereRaw('new_values::text ILIKE ?', ["%{$search}%"])
            ));
    }
}
