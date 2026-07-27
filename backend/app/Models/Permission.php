<?php

namespace App\Models;

use App\Enums\ModuleEnum;
use App\Enums\PermissionActionEnum;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Permission extends Model
{
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'module',
        'action',
    ];

    protected function casts(): array
    {
        return [
            'module' => ModuleEnum::class,
            'action' => PermissionActionEnum::class,
        ];
    }

    public function rolePermissions(): HasMany
    {
        return $this->hasMany(RolePermission::class);
    }
}
