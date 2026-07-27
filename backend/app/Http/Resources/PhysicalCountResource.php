<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PhysicalCountResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'count_type' => $this->count_type?->value,
            'count_type_label' => $this->count_type?->label(),
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'holder_id' => $this->holder_id,
            'holder' => $this->whenLoaded('holder', fn () => $this->holder ? [
                'id' => $this->holder->id,
                'holder_type' => $this->holder->holder_type?->value,
                'name' => $this->holder->displayName(),
            ] : null),
            'counted_by' => $this->counted_by,
            'counter' => $this->whenLoaded('counter', fn () => $this->counter ? [
                'id' => $this->counter->id,
                'name' => $this->counter->name,
            ] : null),
            'started_at' => $this->started_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'items' => PhysicalCountItemResource::collection($this->whenLoaded('items')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
