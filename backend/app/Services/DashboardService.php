<?php

namespace App\Services;

use App\Models\Alert;
use App\Models\Category;
use App\Models\Item;
use App\Models\ItemSerial;
use App\Models\Location;
use App\Models\PhysicalCountItem;
use App\Models\PurchaseOrder;
use App\Models\StockMovement;
use App\Models\Supplier;
use Illuminate\Support\Collection;

class DashboardService
{
    /**
     * @return array{
     *     total_items: int,
     *     total_categories: int,
     *     total_locations: int,
     *     total_suppliers: int,
     *     low_stock_count: int,
     *     inventory_value: float,
     *     recent_movements: Collection<int, StockMovement>,
     *     active_alerts_count: int,
     *     pending_purchase_orders_count: int,
     *     warranties_expiring_count: int,
     *     pending_count_differences: int
     * }
     */
    public function summary(): array
    {
        return [
            'total_items' => Item::query()->count(),
            'total_categories' => Category::query()->count(),
            'total_locations' => Location::query()->count(),
            'total_suppliers' => Supplier::query()->count(),
            'low_stock_count' => Item::query()->whereColumn('quantity', '<=', 'min_stock')->where('is_active', true)->count(),
            'inventory_value' => (float) Item::query()->selectRaw('COALESCE(SUM(quantity * unit_price), 0) as value')->value('value'),
            'recent_movements' => StockMovement::query()->with(['item', 'user'])->latest('created_at')->limit(10)->get(),
            'active_alerts_count' => Alert::query()->where('is_read', false)->count(),
            'pending_purchase_orders_count' => PurchaseOrder::query()->whereIn('status', ['borrador', 'enviada', 'recibida_parcial'])->count(),
            'warranties_expiring_count' => ItemSerial::query()
                ->whereBetween('warranty_expires_at', [now(), now()->addDays(30)])
                ->count(),
            'pending_count_differences' => PhysicalCountItem::query()
                ->whereColumn('counted_quantity', '!=', 'expected_quantity')
                ->count(),
        ];
    }
}
