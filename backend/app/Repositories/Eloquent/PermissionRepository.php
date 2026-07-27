<?php

namespace App\Repositories\Eloquent;

use App\Enums\ModuleEnum;
use App\Enums\PermissionActionEnum;
use App\Models\Permission;
use App\Models\RolePermission;
use App\Models\User;
use App\Models\UserPermission;
use App\Repositories\Contracts\PermissionRepositoryInterface;
use Illuminate\Support\Facades\DB;

class PermissionRepository implements PermissionRepositoryInterface
{
    public function matrixForRole(string $role): array
    {
        $matrix = $this->emptyMatrix();

        $granted = Permission::query()
            ->whereHas('rolePermissions', fn ($query) => $query->where('role', $role))
            ->get(['module', 'action']);

        foreach ($granted as $permission) {
            $matrix[$permission->module->value][$permission->action->value] = true;
        }

        return $matrix;
    }

    public function syncRolePermissions(string $role, array $matrix): array
    {
        $permissions = Permission::query()->get(['id', 'module', 'action'])
            ->keyBy(fn (Permission $permission) => "{$permission->module->value}.{$permission->action->value}");

        $grantedIds = [];

        foreach ($matrix as $module => $actions) {
            foreach ($actions as $action => $granted) {
                if (! $granted) {
                    continue;
                }

                $permission = $permissions->get("{$module}.{$action}");

                if ($permission) {
                    $grantedIds[] = $permission->id;
                }
            }
        }

        DB::transaction(function () use ($role, $grantedIds) {
            RolePermission::query()->where('role', $role)->delete();

            foreach ($grantedIds as $permissionId) {
                RolePermission::create(['role' => $role, 'permission_id' => $permissionId]);
            }
        });

        return $this->matrixForRole($role);
    }

    public function roleHasPermission(string $role, string $module, string $action): bool
    {
        return RolePermission::query()
            ->where('role', $role)
            ->whereHas('permission', fn ($query) => $query->where('module', $module)->where('action', $action))
            ->exists();
    }

    public function matrixForUser(User $user): array
    {
        $matrix = $this->matrixForRole($user->role->value);

        $overrides = UserPermission::query()
            ->where('user_id', $user->id)
            ->with('permission')
            ->get();

        foreach ($overrides as $override) {
            $matrix[$override->permission->module->value][$override->permission->action->value] = $override->granted;
        }

        return $matrix;
    }

    public function syncUserPermissions(string $userId, string $role, array $matrix): array
    {
        $roleDefaults = $this->matrixForRole($role);

        $permissions = Permission::query()->get(['id', 'module', 'action'])
            ->keyBy(fn (Permission $permission) => "{$permission->module->value}.{$permission->action->value}");

        DB::transaction(function () use ($userId, $matrix, $roleDefaults, $permissions) {
            foreach ($matrix as $module => $actions) {
                foreach ($actions as $action => $granted) {
                    $permission = $permissions->get("{$module}.{$action}");

                    if (! $permission) {
                        continue;
                    }

                    $matchesRoleDefault = ($roleDefaults[$module][$action] ?? false) === $granted;

                    if ($matchesRoleDefault) {
                        UserPermission::query()
                            ->where('user_id', $userId)
                            ->where('permission_id', $permission->id)
                            ->delete();

                        continue;
                    }

                    UserPermission::query()->updateOrCreate(
                        ['user_id' => $userId, 'permission_id' => $permission->id],
                        ['granted' => $granted],
                    );
                }
            }
        });

        return $this->matrixForUser(User::findOrFail($userId));
    }

    public function userOverride(string $userId, string $module, string $action): ?bool
    {
        $override = UserPermission::query()
            ->where('user_id', $userId)
            ->whereHas('permission', fn ($query) => $query->where('module', $module)->where('action', $action))
            ->first();

        return $override?->granted;
    }

    private function emptyMatrix(): array
    {
        $matrix = [];

        foreach (ModuleEnum::values() as $module) {
            foreach (PermissionActionEnum::values() as $action) {
                $matrix[$module][$action] = false;
            }
        }

        return $matrix;
    }
}
