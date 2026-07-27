<?php

namespace App\Services;

use App\Models\Item;
use App\Models\ItemSerial;
use App\Models\PhysicalCountItem;
use App\Models\StockMovement;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ReportService
{
    public const REPORTS = [
        'stock_by_location', 'stock_by_technician', 'stock_by_vehicle', 'valued_inventory',
        'inventory_rotation', 'most_used_items', 'items_without_movement', 'consumption_by_project',
        'consumption_by_client', 'movement_history', 'low_stock', 'warranties', 'installed_by_client',
        'stock_by_supplier', 'adjustments', 'count_differences',
    ];

    /**
     * @return array{columns: array<int, array{key: string, label: string}>, rows: array<int, array<string, mixed>>}
     */
    public function run(string $report, array $filters): array
    {
        return match ($report) {
            'stock_by_location' => $this->stockByLocation(),
            'stock_by_technician' => $this->stockByHolderType('tecnico'),
            'stock_by_vehicle' => $this->stockByHolderType('vehiculo'),
            'valued_inventory' => $this->valuedInventory(),
            'inventory_rotation' => $this->inventoryRotation($filters),
            'most_used_items' => $this->mostUsedItems($filters),
            'items_without_movement' => $this->itemsWithoutMovement($filters),
            'consumption_by_project' => $this->consumptionByDimension('project_id', 'project', $filters),
            'consumption_by_client' => $this->consumptionByDimension('client_id', 'client', $filters),
            'movement_history' => $this->movementHistory($filters),
            'low_stock' => $this->lowStock(),
            'warranties' => $this->warranties($filters),
            'installed_by_client' => $this->installedByClient(),
            'stock_by_supplier' => $this->stockBySupplier(),
            'adjustments' => $this->adjustments($filters),
            'count_differences' => $this->countDifferences(),
            default => ['columns' => [], 'rows' => []],
        };
    }

    private function stockByLocation(): array
    {
        $rows = Item::query()
            ->join('locations', 'locations.id', '=', 'items.location_id')
            ->selectRaw('locations.name as location, count(items.id) as items_count, sum(items.quantity) as total_quantity, sum(items.quantity * items.unit_price) as total_value')
            ->groupBy('locations.name')
            ->orderBy('locations.name')
            ->get();

        return [
            'columns' => [
                ['key' => 'location', 'label' => 'Bodega'],
                ['key' => 'items_count', 'label' => 'Productos'],
                ['key' => 'total_quantity', 'label' => 'Cantidad total'],
                ['key' => 'total_value', 'label' => 'Valor total'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function stockByHolderType(string $holderType): array
    {
        $serials = ItemSerial::query()
            ->with(['item', 'currentHolder.technician', 'currentHolder.vehicle'])
            ->whereHas('currentHolder', fn ($q) => $q->where('holder_type', $holderType))
            ->get()
            ->map(fn (ItemSerial $serial) => [
                'holder' => $serial->currentHolder?->displayName(),
                'item' => $serial->item?->name,
                'serial_number' => $serial->serial_number,
                'status' => $serial->status_label ?? $serial->status?->label(),
            ]);

        return [
            'columns' => [
                ['key' => 'holder', 'label' => $holderType === 'tecnico' ? 'Técnico' : 'Vehículo'],
                ['key' => 'item', 'label' => 'Artículo'],
                ['key' => 'serial_number', 'label' => 'Serie'],
                ['key' => 'status', 'label' => 'Estado'],
            ],
            'rows' => $serials->toArray(),
        ];
    }

    private function valuedInventory(): array
    {
        $rows = Item::query()
            ->join('categories', 'categories.id', '=', 'items.category_id')
            ->selectRaw('categories.name as category, count(items.id) as items_count, sum(items.quantity) as total_quantity, sum(items.quantity * items.unit_price) as total_value')
            ->groupBy('categories.name')
            ->orderByDesc('total_value')
            ->get();

        return [
            'columns' => [
                ['key' => 'category', 'label' => 'Categoría'],
                ['key' => 'items_count', 'label' => 'Productos'],
                ['key' => 'total_quantity', 'label' => 'Cantidad'],
                ['key' => 'total_value', 'label' => 'Valor total'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function inventoryRotation(array $filters): array
    {
        $dateFrom = $filters['date_from'] ?? Carbon::now()->subDays(90)->toDateString();
        $dateTo = $filters['date_to'] ?? Carbon::now()->toDateString();

        $rows = DB::table('stock_movements')
            ->join('items', 'items.id', '=', 'stock_movements.item_id')
            ->where('stock_movements.type', 'out')
            ->whereBetween('stock_movements.created_at', [$dateFrom, $dateTo])
            ->selectRaw('items.name as item, items.quantity as current_stock, sum(stock_movements.quantity) as total_out')
            ->groupBy('items.id', 'items.name', 'items.quantity')
            ->orderByDesc('total_out')
            ->get()
            ->map(fn ($row) => [
                'item' => $row->item,
                'total_out' => $row->total_out,
                'current_stock' => $row->current_stock,
                'rotation' => $row->current_stock > 0 ? round($row->total_out / $row->current_stock, 2) : null,
            ]);

        return [
            'columns' => [
                ['key' => 'item', 'label' => 'Artículo'],
                ['key' => 'total_out', 'label' => 'Salidas del periodo'],
                ['key' => 'current_stock', 'label' => 'Stock actual'],
                ['key' => 'rotation', 'label' => 'Rotación (salidas/stock)'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function mostUsedItems(array $filters): array
    {
        $rows = DB::table('stock_movements')
            ->join('items', 'items.id', '=', 'stock_movements.item_id')
            ->where('stock_movements.type', 'out')
            ->when($filters['date_from'] ?? null, fn ($q, $date) => $q->whereDate('stock_movements.created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn ($q, $date) => $q->whereDate('stock_movements.created_at', '<=', $date))
            ->selectRaw('items.name as item, items.sku, count(stock_movements.id) as movements_count, sum(stock_movements.quantity) as total_quantity')
            ->groupBy('items.id', 'items.name', 'items.sku')
            ->orderByDesc('total_quantity')
            ->limit(50)
            ->get()
            ->map(fn ($row) => (array) $row);

        return [
            'columns' => [
                ['key' => 'sku', 'label' => 'SKU'],
                ['key' => 'item', 'label' => 'Artículo'],
                ['key' => 'movements_count', 'label' => 'N.º de salidas'],
                ['key' => 'total_quantity', 'label' => 'Cantidad total'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function itemsWithoutMovement(array $filters): array
    {
        $days = (int) ($filters['days'] ?? 90);
        $cutoff = Carbon::now()->subDays($days);

        $rows = Item::query()
            ->where('is_active', true)
            ->whereDoesntHave('stockMovements', fn ($q) => $q->where('created_at', '>=', $cutoff))
            ->select('sku', 'name', 'quantity', 'updated_at')
            ->orderBy('name')
            ->get();

        return [
            'columns' => [
                ['key' => 'sku', 'label' => 'SKU'],
                ['key' => 'name', 'label' => 'Artículo'],
                ['key' => 'quantity', 'label' => 'Stock actual'],
                ['key' => 'updated_at', 'label' => 'Última actualización'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function consumptionByDimension(string $column, string $label, array $filters): array
    {
        $joinTable = $column === 'project_id' ? 'projects' : 'clients';

        $rows = DB::table('stock_movements')
            ->join('items', 'items.id', '=', 'stock_movements.item_id')
            ->join($joinTable, "{$joinTable}.id", '=', "stock_movements.{$column}")
            ->where('stock_movements.type', 'out')
            ->whereNotNull("stock_movements.{$column}")
            ->when($filters['date_from'] ?? null, fn ($q, $date) => $q->whereDate('stock_movements.created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn ($q, $date) => $q->whereDate('stock_movements.created_at', '<=', $date))
            ->selectRaw("{$joinTable}.name as {$label}, items.name as item, sum(stock_movements.quantity) as total_quantity")
            ->groupBy("{$joinTable}.name", 'items.name')
            ->orderBy("{$joinTable}.name")
            ->get()
            ->map(fn ($row) => (array) $row);

        return [
            'columns' => [
                ['key' => $label, 'label' => ucfirst($label)],
                ['key' => 'item', 'label' => 'Artículo'],
                ['key' => 'total_quantity', 'label' => 'Cantidad consumida'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function movementHistory(array $filters): array
    {
        $rows = StockMovement::query()
            ->with(['item', 'user'])
            ->when($filters['date_from'] ?? null, fn ($q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn ($q, $date) => $q->whereDate('created_at', '<=', $date))
            ->latest('created_at')
            ->limit(200)
            ->get()
            ->map(fn (StockMovement $movement) => [
                'date' => $movement->created_at?->toDateTimeString(),
                'item' => $movement->item?->name,
                'type' => $movement->type_label ?? $movement->type?->label(),
                'quantity' => $movement->quantity,
                'user' => $movement->user?->name,
            ]);

        return [
            'columns' => [
                ['key' => 'date', 'label' => 'Fecha'],
                ['key' => 'item', 'label' => 'Artículo'],
                ['key' => 'type', 'label' => 'Tipo'],
                ['key' => 'quantity', 'label' => 'Cantidad'],
                ['key' => 'user', 'label' => 'Usuario'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function lowStock(): array
    {
        $rows = Item::query()
            ->whereColumn('quantity', '<=', 'min_stock')
            ->where('is_active', true)
            ->select('sku', 'name', 'quantity', 'min_stock', 'reorder_point')
            ->orderBy('quantity')
            ->get();

        return [
            'columns' => [
                ['key' => 'sku', 'label' => 'SKU'],
                ['key' => 'name', 'label' => 'Artículo'],
                ['key' => 'quantity', 'label' => 'Stock actual'],
                ['key' => 'min_stock', 'label' => 'Stock mínimo'],
                ['key' => 'reorder_point', 'label' => 'Punto de reorden'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function warranties(array $filters): array
    {
        $rows = ItemSerial::query()
            ->with('item')
            ->whereNotNull('warranty_expires_at')
            ->when($filters['expiring_only'] ?? null, fn ($q) => $q->whereBetween('warranty_expires_at', [now(), now()->addDays(30)]))
            ->orderBy('warranty_expires_at')
            ->get()
            ->map(fn (ItemSerial $serial) => [
                'serial_number' => $serial->serial_number,
                'item' => $serial->item?->name,
                'status' => $serial->status_label ?? $serial->status?->label(),
                'warranty_expires_at' => $serial->warranty_expires_at?->toDateString(),
            ]);

        return [
            'columns' => [
                ['key' => 'serial_number', 'label' => 'Serie'],
                ['key' => 'item', 'label' => 'Equipo'],
                ['key' => 'status', 'label' => 'Estado'],
                ['key' => 'warranty_expires_at', 'label' => 'Vence garantía'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function installedByClient(): array
    {
        $rows = ItemSerial::query()
            ->with(['item', 'client'])
            ->where('status', 'instalado')
            ->whereNotNull('client_id')
            ->get()
            ->map(fn (ItemSerial $serial) => [
                'client' => $serial->client?->name,
                'item' => $serial->item?->name,
                'serial_number' => $serial->serial_number,
                'installation_address' => $serial->installation_address,
            ]);

        return [
            'columns' => [
                ['key' => 'client', 'label' => 'Cliente'],
                ['key' => 'item', 'label' => 'Equipo'],
                ['key' => 'serial_number', 'label' => 'Serie'],
                ['key' => 'installation_address', 'label' => 'Dirección'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function stockBySupplier(): array
    {
        $rows = Item::query()
            ->join('suppliers', 'suppliers.id', '=', 'items.supplier_id')
            ->selectRaw('suppliers.name as supplier, count(items.id) as items_count, sum(items.quantity) as total_quantity, sum(items.quantity * items.unit_price) as total_value')
            ->groupBy('suppliers.name')
            ->orderByDesc('total_value')
            ->get();

        return [
            'columns' => [
                ['key' => 'supplier', 'label' => 'Proveedor'],
                ['key' => 'items_count', 'label' => 'Productos'],
                ['key' => 'total_quantity', 'label' => 'Cantidad'],
                ['key' => 'total_value', 'label' => 'Valor total'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function adjustments(array $filters): array
    {
        $rows = StockMovement::query()
            ->with(['item', 'user'])
            ->where('type', 'adjustment')
            ->when($filters['date_from'] ?? null, fn ($q, $date) => $q->whereDate('created_at', '>=', $date))
            ->when($filters['date_to'] ?? null, fn ($q, $date) => $q->whereDate('created_at', '<=', $date))
            ->latest('created_at')
            ->limit(200)
            ->get()
            ->map(fn (StockMovement $movement) => [
                'date' => $movement->created_at?->toDateTimeString(),
                'item' => $movement->item?->name,
                'previous_quantity' => $movement->previous_quantity,
                'new_quantity' => $movement->new_quantity,
                'user' => $movement->user?->name,
                'note' => $movement->note,
            ]);

        return [
            'columns' => [
                ['key' => 'date', 'label' => 'Fecha'],
                ['key' => 'item', 'label' => 'Artículo'],
                ['key' => 'previous_quantity', 'label' => 'Cantidad anterior'],
                ['key' => 'new_quantity', 'label' => 'Cantidad nueva'],
                ['key' => 'user', 'label' => 'Usuario'],
                ['key' => 'note', 'label' => 'Nota'],
            ],
            'rows' => $rows->toArray(),
        ];
    }

    private function countDifferences(): array
    {
        $rows = PhysicalCountItem::query()
            ->with(['item', 'physicalCount'])
            ->whereColumn('counted_quantity', '!=', 'expected_quantity')
            ->get()
            ->map(fn (PhysicalCountItem $line) => [
                'count_code' => $line->physicalCount?->code,
                'item' => $line->item?->name,
                'expected_quantity' => (float) $line->expected_quantity,
                'counted_quantity' => (float) $line->counted_quantity,
                'difference' => $line->difference(),
            ]);

        return [
            'columns' => [
                ['key' => 'count_code', 'label' => 'Conteo'],
                ['key' => 'item', 'label' => 'Artículo'],
                ['key' => 'expected_quantity', 'label' => 'Esperado'],
                ['key' => 'counted_quantity', 'label' => 'Contado'],
                ['key' => 'difference', 'label' => 'Diferencia'],
            ],
            'rows' => $rows->toArray(),
        ];
    }
}
