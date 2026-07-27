<?php

namespace App\Models\Concerns;

use App\Models\AuditLog;
use Illuminate\Support\Facades\Auth;

trait Auditable
{
    public static function bootAuditable(): void
    {
        static::created(fn ($model) => static::writeAuditLog($model, 'created', [], $model->getAttributes()));

        static::updated(function ($model) {
            $changes = $model->getChanges();
            unset($changes['updated_at']);

            if (empty($changes)) {
                return;
            }

            static::writeAuditLog($model, 'updated', array_intersect_key($model->getOriginal(), $changes), $changes);
        });

        static::deleted(fn ($model) => static::writeAuditLog($model, 'deleted', $model->getAttributes(), []));
    }

    protected static function writeAuditLog($model, string $action, array $old, array $new): void
    {
        AuditLog::create([
            'user_id' => Auth::guard('api')->id(),
            'auditable_type' => get_class($model),
            'auditable_id' => (string) $model->getKey(),
            'action' => $action,
            'old_values' => static::redactSensitive($old) ?: null,
            'new_values' => static::redactSensitive($new) ?: null,
            'ip_address' => request()?->ip(),
            'user_agent' => request()?->userAgent(),
        ]);
    }

    protected static function redactSensitive(array $values): array
    {
        foreach (['password', 'remember_token'] as $key) {
            if (array_key_exists($key, $values)) {
                $values[$key] = '••••••••';
            }
        }

        return $values;
    }
}
