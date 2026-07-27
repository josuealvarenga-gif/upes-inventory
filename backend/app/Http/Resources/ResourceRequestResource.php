<?php

namespace App\Http\Resources;

use App\Http\Resources\AttachmentResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ResourceRequestResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'attachments' => AttachmentResource::collection($this->whenLoaded('attachments')),
            'id' => $this->id,
            'reason' => $this->reason,
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'admin_comment' => $this->admin_comment,
            'responded_at' => $this->responded_at?->toIso8601String(),
            'user' => [
                'id' => $this->whenLoaded('user', fn () => $this->user->id),
                'name' => $this->whenLoaded('user', fn () => $this->user->name),
                'email' => $this->whenLoaded('user', fn () => $this->user->email),
                'phone' => $this->whenLoaded('user', fn () => $this->user->phone),
                'profile_photo_url' => $this->whenLoaded('user', fn () => $this->user->profile_photo_url),
                'role' => $this->whenLoaded('user', fn () => $this->user->role?->value),
                'role_label' => $this->whenLoaded('user', fn () => $this->user->role?->label()),
            ],
            'responder' => $this->whenLoaded('responder', fn () => $this->responder ? [
                'id' => $this->responder->id,
                'name' => $this->responder->name,
            ] : null),
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($line) => [
                'id' => $line->id,
                'item_id' => $line->item_id,
                'item_name' => $line->item?->name,
                'item_sku' => $line->item?->sku,
                'quantity' => $line->quantity,
            ])),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
