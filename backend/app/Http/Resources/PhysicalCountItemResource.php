<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PhysicalCountItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_id' => $this->item_id,
            'item' => new ItemResource($this->whenLoaded('item')),
            'serial_id' => $this->serial_id,
            'serial' => new ItemSerialResource($this->whenLoaded('serial')),
            'lot_id' => $this->lot_id,
            'lot' => new ItemLotResource($this->whenLoaded('lot')),
            'expected_quantity' => (float) $this->expected_quantity,
            'counted_quantity' => (float) $this->counted_quantity,
            'difference' => $this->difference(),
            'attachments' => AttachmentResource::collection($this->whenLoaded('attachments')),
        ];
    }
}
