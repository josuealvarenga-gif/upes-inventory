<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TechnicianResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'crew_id' => $this->crew_id,
            'name' => $this->name,
            'phone' => $this->phone,
            'is_active' => $this->is_active,
            'holder_id' => $this->whenLoaded('holder', fn () => $this->holder?->id),
            'crew' => $this->whenLoaded('crew', fn () => $this->crew ? ['id' => $this->crew->id, 'name' => $this->crew->name] : null),
            'user' => $this->whenLoaded('user', fn () => $this->user ? ['id' => $this->user->id, 'name' => $this->user->name ?? null] : null),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
