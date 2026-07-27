<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TransferResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'quantity' => $this->quantity !== null ? (float) $this->quantity : null,
            'item' => new ItemResource($this->whenLoaded('item')),
            'from_holder' => $this->whenLoaded('fromHolder', fn () => $this->fromHolder ? [
                'id' => $this->fromHolder->id,
                'holder_type' => $this->fromHolder->holder_type?->value,
                'name' => $this->fromHolder->displayName(),
            ] : null),
            'to_holder' => $this->whenLoaded('toHolder', fn () => $this->toHolder ? [
                'id' => $this->toHolder->id,
                'holder_type' => $this->toHolder->holder_type?->value,
                'name' => $this->toHolder->displayName(),
            ] : null),
            'serial' => $this->whenLoaded('serial', fn () => $this->serial ? ['id' => $this->serial->id, 'serial_number' => $this->serial->serial_number] : null),
            'lot' => $this->whenLoaded('lot', fn () => $this->lot ? ['id' => $this->lot->id, 'lot_code' => $this->lot->lot_code] : null),
            'user' => new UserResource($this->whenLoaded('user')),
            'transferred_at' => $this->transferred_at?->toIso8601String(),
        ];
    }
}
