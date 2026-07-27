<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BulkImportResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type?->value,
            'type_label' => $this->type?->label(),
            'source' => $this->source?->value,
            'source_label' => $this->source?->label(),
            'original_filename' => $this->original_filename,
            'status' => $this->status?->value,
            'status_label' => $this->status?->label(),
            'total_rows' => $this->total_rows,
            'success_rows' => $this->success_rows,
            'error_rows' => $this->error_rows,
            'has_error_file' => ! empty($this->error_file_path),
            'user' => [
                'id' => $this->whenLoaded('user', fn () => $this->user->id),
                'name' => $this->whenLoaded('user', fn () => $this->user->name),
            ],
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
