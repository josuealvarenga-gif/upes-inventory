<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * A per-user override on top of the role's default permission. When a row
 * exists here for a given user+permission, its "granted" value wins over
 * whatever the user's role would otherwise allow (see PermissionService::can()).
 * Absence of a row means "inherit from role" — rows are only written for
 * module+action pairs that actually differ from the role default, so this
 * table stays sparse.
 */
class UserPermission extends Model
{
    use Auditable;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'user_id',
        'permission_id',
        'granted',
    ];

    protected function casts(): array
    {
        return [
            'granted' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function permission(): BelongsTo
    {
        return $this->belongsTo(Permission::class);
    }
}
