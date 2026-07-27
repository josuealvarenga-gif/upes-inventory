<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItemSerialResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'serial_number' => $this->serial_number,
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'purchase_date' => $this->purchase_date?->toDateString(),
            'warranty_expires_at' => $this->warranty_expires_at?->toDateString(),
            'bin_location' => $this->bin_location,
            'installation_address' => $this->installation_address,
            'item' => new ItemResource($this->whenLoaded('item')),
            'supplier' => new SupplierResource($this->whenLoaded('supplier')),
            'client' => $this->whenLoaded('client', fn () => $this->client ? ['id' => $this->client->id, 'name' => $this->client->name] : null),
            'technician' => $this->whenLoaded('technician', fn () => $this->technician ? ['id' => $this->technician->id, 'name' => $this->technician->name] : null),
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
