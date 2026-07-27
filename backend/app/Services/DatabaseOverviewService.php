<?php

namespace App\Services;

use App\Models\Category;
use App\Models\Item;
use App\Models\Location;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class DatabaseOverviewService
{
    public const TABLES = ['users', 'categories', 'locations', 'suppliers', 'items', 'stock_movements'];

    private const SORTABLE = [
        'users' => ['name', 'email', 'role', 'created_at'],
        'categories' => ['name', 'created_at'],
        'locations' => ['name', 'created_at'],
        'suppliers' => ['name', 'created_at'],
        'items' => ['sku', 'name', 'quantity', 'unit_price', 'created_at'],
        'stock_movements' => ['type', 'quantity', 'created_at'],
    ];

    public function paginate(string $table, array $filters, int $perPage, ?string $sortBy, string $sortDir): LengthAwarePaginator
    {
        return $this->applySort($this->queryFor($table, $filters), $table, $sortBy, $sortDir)
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Builds the filtered (unpaginated) query for a table, reused by the Excel export
     * so both paths apply exactly the same filters.
     */
    public function queryFor(string $table, array $filters): Builder
    {
        return match ($table) {
            'users' => $this->usersQuery($filters),
            'categories' => $this->categoriesQuery($filters),
            'locations' => $this->locationsQuery($filters),
            'suppliers' => $this->suppliersQuery($filters),
            'items' => $this->itemsQuery($filters),
            'stock_movements' => $this->stockMovementsQuery($filters),
        };
    }

    public function applySort(Builder $query, string $table, ?string $sortBy, string $sortDir): Builder
    {
        $sortDir = strtolower($sortDir) === 'asc' ? 'asc' : 'desc';
        $allowed = self::SORTABLE[$table] ?? [];

        if ($sortBy && in_array($sortBy, $allowed, true)) {
            return $query->orderBy($sortBy, $sortDir);
        }

        return $query->orderBy('created_at', 'desc');
    }

    private function usersQuery(array $filters): Builder
    {
        return User::query()
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where(
                fn (Builder $q) => $q->where('name', 'ilike', "%{$search}%")->orWhere('email', 'ilike', "%{$search}%")
            ))
            ->when($filters['role'] ?? null, fn (Builder $q, $role) => $q->where('role', $role))
            ->when($filters['date_from'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '<=', $date));
    }

    private function categoriesQuery(array $filters): Builder
    {
        return Category::query()
            ->withCount('items')
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('name', 'ilike', "%{$search}%"))
            ->when($filters['date_from'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '<=', $date));
    }

    private function locationsQuery(array $filters): Builder
    {
        return Location::query()
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('name', 'ilike', "%{$search}%"))
            ->when($filters['date_from'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '<=', $date));
    }

    private function suppliersQuery(array $filters): Builder
    {
        return Supplier::query()
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where(
                fn (Builder $q) => $q->where('name', 'ilike', "%{$search}%")->orWhere('email', 'ilike', "%{$search}%")
            ))
            ->when($filters['date_from'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '<=', $date));
    }

    private function itemsQuery(array $filters): Builder
    {
        return Item::query()
            ->with(['category', 'location', 'supplier'])
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where(
                fn (Builder $q) => $q->where('name', 'ilike', "%{$search}%")->orWhere('sku', 'ilike', "%{$search}%")
            ))
            ->when($filters['category_id'] ?? null, fn (Builder $q, $v) => $q->where('category_id', $v))
            ->when($filters['location_id'] ?? null, fn (Builder $q, $v) => $q->where('location_id', $v))
            ->when($filters['supplier_id'] ?? null, fn (Builder $q, $v) => $q->where('supplier_id', $v))
            ->when(
                array_key_exists('low_stock', $filters) && $filters['low_stock'],
                fn (Builder $q) => $q->whereColumn('quantity', '<=', 'min_stock')
            )
            ->when($filters['date_from'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '<=', $date));
    }

    private function stockMovementsQuery(array $filters): Builder
    {
        return StockMovement::query()
            ->with(['item', 'user'])
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('note', 'ilike', "%{$search}%"))
            ->when($filters['type'] ?? null, fn (Builder $q, $v) => $q->where('type', $v))
            ->when($filters['user_id'] ?? null, fn (Builder $q, $v) => $q->where('user_id', $v))
            ->when($filters['item_id'] ?? null, fn (Builder $q, $v) => $q->where('item_id', $v))
            ->when($filters['date_from'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn (Builder $q, $date) => $q->whereDate('created_at', '<=', $date));
    }
}
