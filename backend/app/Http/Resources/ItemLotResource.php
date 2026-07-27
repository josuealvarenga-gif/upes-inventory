<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItemLotResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'lot_code' => $this->lot_code,
            'quantity' => (float) $this->quantity,
            'unit_cost' => (float) $this->unit_cost,
            'total_cost' => (float) $this->quantity * (float) $this->unit_cost,
            'received_at' => $this->received_at?->toDateString(),
            'expires_at' => $this->expires_at?->toDateString(),
            'bin_location' => $this->bin_location,
            'item' => new ItemResource($this->whenLoaded('item')),
            'supplier' => new SupplierResource($this->whenLoaded('supplier')),
            'current_holder' => $this->whenLoaded('currentHolder', fn () => $this->currentHolder ? [
                'id' => $this->currentHolder->id,
                'holder_type' => $this->currentHolder->holder_type?->value,
                'name' => $this->currentHolder->displayName(),
            ] : null),
            'item_id' => $this->item_id,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
