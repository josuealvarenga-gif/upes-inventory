<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class AuditLogDetailResource extends AuditLogResource
{
    public function toArray(Request $request): array
    {
        return array_merge(parent::toArray($request), [
            'diff' => $this->buildDiff(),
        ]);
    }

    protected function buildDiff(): array
    {
        $old = $this->old_values ?? [];
        $new = $this->new_values ?? [];

        $fields = array_unique(array_merge(array_keys($old), array_keys($new)));

        return array_map(fn (string $field) => [
            'field' => $field,
            'before' => array_key_exists($field, $old) ? $old[$field] : null,
            'after' => array_key_exists($field, $new) ? $new[$field] : null,
        ], $fields);
    }
}
