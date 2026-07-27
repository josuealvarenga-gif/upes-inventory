<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PurchaseOrderItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_id' => $this->item_id,
            'item' => new ItemResource($this->whenLoaded('item')),
            'quantity_ordered' => (float) $this->quantity_ordered,
            'quantity_received' => (float) $this->quantity_received,
            'pending_quantity' => (float) $this->quantity_ordered - (float) $this->quantity_received,
            'unit_price' => (float) $this->unit_price,
            'subtotal' => (float) $this->quantity_ordered * (float) $this->unit_price,
        ];
    }
}
