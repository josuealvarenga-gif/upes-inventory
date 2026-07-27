<?php

namespace App\Services;

use App\Models\Item;
use App\Models\PhysicalCount;
use Illuminate\Support\Facades\DB;

class KpiService
{
    public function summary(): array
    {
        return [
            'total_inventory_value' => $this->totalInventoryValue(),
            'overall_rotation' => $this->overallRotation(),
            'consumption_by_crew' => $this->consumptionByCrew(),
            'most_used_materials' => $this->mostUsedMaterials(),
            'physical_count_compliance' => $this->physicalCountCompliance(),
        ];
    }

    private function totalInventoryValue(): float
    {
        return (float) Item::query()->selectRaw('COALESCE(SUM(quantity * unit_price), 0) as value')->value('value');
    }

    private function overallRotation(): ?float
    {
        $totalOut = (float) DB::table('stock_movements')
            ->where('type', 'out')
            ->where('created_at', '>=', now()->subDays(90))
            ->sum('quantity');

        $totalStock = (float) Item::query()->sum('quantity');

        return $totalStock > 0 ? round($totalOut / $totalStock, 2) : null;
    }

    private function consumptionByCrew(): array
    {
        return DB::table('stock_movements')
            ->join('crews', 'crews.id', '=', 'stock_movements.crew_id')
            ->where('stock_movements.type', 'out')
            ->selectRaw('crews.name as crew, sum(stock_movements.quantity) as total_quantity')
            ->groupBy('crews.name')
            ->orderByDesc('total_quantity')
            ->get()
            ->map(fn ($row) => (array) $row)
            ->toArray();
    }

    private function mostUsedMaterials(): array
    {
        return DB::table('stock_movements')
            ->join('items', 'items.id', '=', 'stock_movements.item_id')
            ->where('stock_movements.type', 'out')
            ->where('items.type', 'material')
            ->selectRaw('items.name as item, sum(stock_movements.quantity) as total_quantity')
            ->groupBy('items.name')
            ->orderByDesc('total_quantity')
            ->limit(10)
            ->get()
            ->map(fn ($row) => (array) $row)
            ->toArray();
    }

    private function physicalCountCompliance(): array
    {
        $total = PhysicalCount::query()->where('status', 'completado')->count();

        $withDifferences = PhysicalCount::query()
            ->where('status', 'completado')
            ->whereHas('items', fn ($q) => $q->whereColumn('counted_quantity', '!=', 'expected_quantity'))
            ->count();

        return [
            'total_completed' => $total,
            'with_differences' => $withDifferences,
            'without_differences' => $total - $withDifferences,
            'compliance_rate' => $total > 0 ? round((($total - $withDifferences) / $total) * 100, 1) : null,
        ];
    }
}
