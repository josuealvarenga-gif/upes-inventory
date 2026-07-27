<?php

namespace App\Http\Resources;

use App\Enums\ToolLoanStatusEnum;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ToolLoanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_id' => $this->item_id,
            'item' => new ItemResource($this->whenLoaded('item')),
            'serial_id' => $this->serial_id,
            'serial' => new ItemSerialResource($this->whenLoaded('serial')),
            'technician_id' => $this->technician_id,
            'technician' => $this->whenLoaded('technician', fn () => $this->technician ? [
                'id' => $this->technician->id,
                'name' => $this->technician->name,
            ] : null),
            'loaned_at' => $this->loaned_at?->toIso8601String(),
            'expected_return_at' => $this->expected_return_at?->toDateString(),
            'returned_at' => $this->returned_at?->toIso8601String(),
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'is_overdue' => $this->status?->value === ToolLoanStatusEnum::PRESTADO->value
                && $this->expected_return_at !== null
                && $this->expected_return_at->isPast(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
