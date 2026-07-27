<?php

namespace App\Http\Resources;

use App\Services\AuditLogService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AuditLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'action' => $this->action,
            'auditable_type' => $this->auditableTypeAlias(),
            'auditable_id' => $this->auditable_id,
            'user' => $this->whenLoaded('user', fn () => $this->user ? [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email,
            ] : null),
            'ip_address' => $this->ip_address,
            'created_at' => $this->created_at?->toIso8601String(),
            'changed_fields' => $this->changedFields(),
        ];
    }

    protected function auditableTypeAlias(): string
    {
        $alias = array_search($this->auditable_type, AuditLogService::MODEL_ALIASES, true);

        return $alias !== false ? $alias : class_basename($this->auditable_type);
    }

    protected function changedFields(): array
    {
        if ($this->action === 'deleted') {
            return array_keys($this->old_values ?? []);
        }

        return array_keys($this->new_values ?? []);
    }
}
