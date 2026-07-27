<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WarrantyClaimResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_serial_id' => $this->item_serial_id,
            'item_serial' => new ItemSerialResource($this->whenLoaded('itemSerial')),
            'reported_at' => $this->reported_at?->toDateString(),
            'supplier_id' => $this->supplier_id,
            'supplier' => new SupplierResource($this->whenLoaded('supplier')),
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'replacement_serial_id' => $this->replacement_serial_id,
            'replacement_serial' => new ItemSerialResource($this->whenLoaded('replacementSerial')),
            'notes' => $this->notes,
            'created_by' => $this->created_by,
            'creator' => $this->whenLoaded('creator', fn () => $this->creator ? [
                'id' => $this->creator->id,
                'name' => $this->creator->name,
            ] : null),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
