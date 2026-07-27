<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\StockMovementResource;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(private readonly DashboardService $dashboard)
    {
    }

    public function summary(): JsonResponse
    {
        $summary = $this->dashboard->summary();

        return response()->json([
            'total_items' => $summary['total_items'],
            'total_categories' => $summary['total_categories'],
            'total_locations' => $summary['total_locations'],
            'total_suppliers' => $summary['total_suppliers'],
            'low_stock_count' => $summary['low_stock_count'],
            'inventory_value' => $summary['inventory_value'],
            'recent_movements' => StockMovementResource::collection($summary['recent_movements']),
            'active_alerts_count' => $summary['active_alerts_count'],
            'pending_purchase_orders_count' => $summary['pending_purchase_orders_count'],
            'warranties_expiring_count' => $summary['warranties_expiring_count'],
            'pending_count_differences' => $summary['pending_count_differences'],
        ]);
    }
}
