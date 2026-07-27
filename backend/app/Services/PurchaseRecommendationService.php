<?php

namespace App\Services;

use App\Models\Item;
use Illuminate\Support\Collection;

class PurchaseRecommendationService
{
    /**
     * Calcula recomendaciones de compra para todos los items activos que
     * están en o por debajo de su punto de reorden (o su stock mínimo, si
     * no tienen punto de reorden definido).
     *
     * La cantidad sugerida busca reponer hasta un nivel razonable por
     * encima del mínimo:
     * - Si el item tiene max_stock definido, se sugiere llegar al mayor
     *   entre max_stock y (min_stock * 2).
     * - Si no tiene max_stock, se sugiere llegar al mayor entre
     *   (min_stock * 3) y min_stock (para no sugerir 0 o negativos cuando
     *   min_stock es muy bajo).
     *
     * @return Collection<int, array<string, mixed>>
     */
    public function recommendations(): Collection
    {
        return Item::query()
            ->with('supplier')
            ->where('is_active', true)
            ->whereNotNull('min_stock')
            ->get()
            ->filter(function (Item $item) {
                $threshold = $item->reorder_point ?? $item->min_stock;

                return $threshold !== null && $item->quantity <= $threshold;
            })
            ->map(function (Item $item) {
                $suggestedQuantity = $this->suggestedQuantity($item);

                return [
                    'item_id' => $item->id,
                    'sku' => $item->sku,
                    'name' => $item->name,
                    'quantity' => $item->quantity,
                    'min_stock' => $item->min_stock,
                    'max_stock' => $item->max_stock,
                    'reorder_point' => $item->reorder_point,
                    'suggested_quantity' => $suggestedQuantity,
                    'supplier_id' => $item->supplier_id,
                    'supplier_name' => $item->supplier?->name,
                    // Usado solo para ordenar: entre más bajo, más urgente.
                    '_urgency_ratio' => $item->min_stock > 0
                        ? $item->quantity / $item->min_stock
                        : 0,
                ];
            })
            ->sortBy('_urgency_ratio')
            ->values()
            ->map(function (array $recommendation) {
                unset($recommendation['_urgency_ratio']);

                return $recommendation;
            });
    }

    private function suggestedQuantity(Item $item): int
    {
        if ($item->max_stock !== null) {
            $target = max($item->max_stock, $item->min_stock * 2);

            return max($target - $item->quantity, 0);
        }

        $target = max($item->min_stock * 3 - $item->quantity, $item->min_stock);

        return max($target, 0);
    }
}
