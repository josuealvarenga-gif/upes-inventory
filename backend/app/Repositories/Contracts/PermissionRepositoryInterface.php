<?php

namespace App\Repositories\Contracts;

use App\Models\User;

interface PermissionRepositoryInterface
{
    /**
     * @return array<string, array<string, bool>> module => [action => granted]
     */
    public function matrixForRole(string $role): array;

    /**
     * @param  array<string, array<string, bool>>  $matrix  module => [action => granted]
     * @return array<string, array<string, bool>>
     */
    public function syncRolePermissions(string $role, array $matrix): array;

    public function roleHasPermission(string $role, string $module, string $action): bool;

    /**
     * The role's default matrix with this user's individual overrides applied
     * on top.
     *
     * @return array<string, array<string, bool>> module => [action => granted]
     */
    public function matrixForUser(User $user): array;

    /**
     * Persists $matrix as per-user overrides, but only for module+action pairs
     * that differ from the user's role default — entries matching the role
     * default are removed so they keep inheriting from the role instead of
     * being pinned.
     *
     * @param  array<string, array<string, bool>>  $matrix  module => [action => granted]
     * @return array<string, array<string, bool>>
     */
    public function syncUserPermissions(string $userId, string $role, array $matrix): array;

    /**
     * Null means "no override — inherit from role".
     */
    public function userOverride(string $userId, string $module, string $action): ?bool;
}
