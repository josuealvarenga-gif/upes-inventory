<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InventoryHolderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'holder_type' => $this->holder_type?->value,
            'holder_type_label' => $this->holder_type?->label(),
            'name' => $this->displayName(),
            'location_id' => $this->location_id,
            'vehicle_id' => $this->vehicle_id,
            'technician_id' => $this->technician_id,
            'project_id' => $this->project_id,
            'serials_count' => $this->when(isset($this->serials_count), fn () => $this->serials_count),
            'lots_count' => $this->when(isset($this->lots_count), fn () => $this->lots_count),
        ];
    }
}
