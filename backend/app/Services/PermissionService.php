<?php

namespace App\Services;

use App\Enums\ModuleEnum;
use App\Enums\PermissionActionEnum;
use App\Models\User;
use App\Repositories\Contracts\PermissionRepositoryInterface;
use Illuminate\Support\Facades\Cache;

class PermissionService
{
    public function __construct(private readonly PermissionRepositoryInterface $permissions)
    {
    }

    public function getMatrixForRole(string $role): array
    {
        return $this->permissions->matrixForRole($role);
    }

    public function updateMatrixForRole(string $role, array $matrix): array
    {
        $updated = $this->permissions->syncRolePermissions($role, $matrix);

        $this->invalidateCache($role);

        return $updated;
    }

    public function getMatrixForUser(User $user): array
    {
        if ($user->isSuperAdmin()) {
            return $this->fullMatrix();
        }

        return $this->permissions->matrixForUser($user);
    }

    public function updateMatrixForUser(User $user, array $matrix): array
    {
        if ($user->isSuperAdmin()) {
            return $this->fullMatrix();
        }

        return $this->permissions->syncUserPermissions($user->id, $user->role->value, $matrix);
    }

    /**
     * super_admin ignores individual overrides entirely (see can()), so its
     * matrix is always displayed as fully granted rather than reading
     * whatever happens to be stored for it.
     */
    private function fullMatrix(): array
    {
        $matrix = [];

        foreach (ModuleEnum::values() as $module) {
            foreach (PermissionActionEnum::values() as $action) {
                $matrix[$module][$action] = true;
            }
        }

        return $matrix;
    }

    /**
     * A per-user override (see user_permissions) always wins over the role
     * default when present; the role's allowed set is used as the fallback.
     * super_admin short-circuits ahead of both — it ignores user_permissions
     * and role_permissions entirely and always passes.
     */
    public function can(User $user, string $module, string $action): bool
    {
        if (! $user->role) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        $override = $this->permissions->userOverride($user->id, $module, $action);

        if ($override !== null) {
            return $override;
        }

        return in_array("{$module}.{$action}", $this->allowedSet($user->role->value), true);
    }

    /**
     * @return array<int, string> flat list of "module.action" strings the role can perform
     */
    private function allowedSet(string $role): array
    {
        return Cache::rememberForever(
            $this->cacheKey($role),
            function () use ($role) {
                $matrix = $this->permissions->matrixForRole($role);
                $allowed = [];

                foreach (ModuleEnum::values() as $module) {
                    foreach (PermissionActionEnum::values() as $action) {
                        if ($matrix[$module][$action] ?? false) {
                            $allowed[] = "{$module}.{$action}";
                        }
                    }
                }

                return $allowed;
            }
        );
    }

    public function invalidateCache(string $role): void
    {
        Cache::forget($this->cacheKey($role));
    }

    private function cacheKey(string $role): string
    {
        return "permissions:role:{$role}";
    }
}
