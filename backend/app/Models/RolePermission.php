<?php

namespace App\Models;

use App\Enums\RoleEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RolePermission extends Model
{
    use Auditable;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'role',
        'permission_id',
    ];

    protected function casts(): array
    {
        return [
            'role' => RoleEnum::class,
        ];
    }

    public function permission(): BelongsTo
    {
        return $this->belongsTo(Permission::class);
    }
}
