<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'profile_photo_url' => $this->profile_photo_url,
            'role' => $this->role?->value,
            'role_label' => $this->role?->label(),
            'operational_role' => $this->operational_role?->value,
            'operational_role_label' => $this->operational_role?->label(),
            'crew_id' => $this->whenLoaded('technician', fn () => $this->technician?->crew_id),
            'technician_id' => $this->whenLoaded('technician', fn () => $this->technician?->id),
            'is_active' => $this->is_active,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
