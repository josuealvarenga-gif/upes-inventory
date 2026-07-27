<?php

namespace Database\Seeders;

use App\Enums\ModuleEnum;
use App\Enums\PermissionActionEnum;
use App\Enums\RoleEnum;
use App\Models\Permission;
use App\Models\RolePermission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    /**
     * Seeds the permission catalog and preloads the role matrix that mirrors the
     * behavior the API already enforced via fixed roles, so switching to the
     * permission table does not change what any existing role can do.
     */
    public function run(): void
    {
        $permissionIds = $this->seedCatalog();

        foreach ($this->defaultMatrix() as $role => $matrix) {
            foreach ($matrix as $module => $actions) {
                foreach ($actions as $action => $granted) {
                    if (! $granted) {
                        continue;
                    }

                    RolePermission::query()->firstOrCreate([
                        'role' => $role,
                        'permission_id' => $permissionIds[$module][$action],
                    ]);
                }
            }
        }
    }

    /**
     * @return array<string, array<string, string>> module => [action => permission_id]
     */
    private function seedCatalog(): array
    {
        $permissionIds = [];

        foreach (ModuleEnum::values() as $module) {
            foreach (PermissionActionEnum::values() as $action) {
                $permission = Permission::query()->firstOrCreate(['module' => $module, 'action' => $action]);
                $permissionIds[$module][$action] = $permission->id;
            }
        }

        return $permissionIds;
    }

    /**
     * @return array<string, array<string, array<string, bool>>> role => module => [action => granted]
     */
    private function defaultMatrix(): array
    {
        $full = ['view' => true, 'create' => true, 'edit' => true, 'delete' => true];
        $noDelete = ['view' => true, 'create' => true, 'edit' => true, 'delete' => false];
        $viewOnly = ['view' => true, 'create' => false, 'edit' => false, 'delete' => false];
        $viewAndCreate = ['view' => true, 'create' => true, 'edit' => false, 'delete' => false];
        $none = ['view' => false, 'create' => false, 'edit' => false, 'delete' => false];

        // super_admin bypasses the permission system entirely at the code level
        // (see PermissionService::can()/getMatrixForUser()), but its catalog rows
        // are still seeded as full so the role-matrix screen displays it
        // accurately if anyone looks it up directly.
        $superAdminMatrix = [];
        foreach (ModuleEnum::values() as $module) {
            $superAdminMatrix[$module] = $full;
        }

        $matrix = [
            RoleEnum::SUPER_ADMIN->value => $superAdminMatrix,
            RoleEnum::ADMIN->value => [
                ModuleEnum::ITEMS->value => $full,
                ModuleEnum::CATEGORIES->value => $full,
                ModuleEnum::LOCATIONS->value => $full,
                ModuleEnum::SUPPLIERS->value => $full,
                ModuleEnum::MOVEMENTS->value => $full,
                ModuleEnum::USERS->value => $full,
                ModuleEnum::DASHBOARD->value => $full,
                ModuleEnum::BULK_IMPORTS->value => $full,
                ModuleEnum::RESOURCE_REQUESTS->value => $full,
            ],
            RoleEnum::EDITOR->value => [
                ModuleEnum::ITEMS->value => $noDelete,
                ModuleEnum::CATEGORIES->value => $noDelete,
                ModuleEnum::LOCATIONS->value => $noDelete,
                ModuleEnum::SUPPLIERS->value => $noDelete,
                ModuleEnum::MOVEMENTS->value => $noDelete,
                ModuleEnum::USERS->value => $none,
                ModuleEnum::DASHBOARD->value => $viewOnly,
                ModuleEnum::BULK_IMPORTS->value => $none,
                ModuleEnum::RESOURCE_REQUESTS->value => $viewAndCreate,
            ],
            RoleEnum::BODEGUERO->value => [
                ModuleEnum::ITEMS->value => $noDelete,
                ModuleEnum::CATEGORIES->value => $viewOnly,
                ModuleEnum::LOCATIONS->value => $viewOnly,
                ModuleEnum::SUPPLIERS->value => $viewOnly,
                ModuleEnum::MOVEMENTS->value => $noDelete,
                ModuleEnum::USERS->value => $none,
                ModuleEnum::DASHBOARD->value => $viewOnly,
                ModuleEnum::BULK_IMPORTS->value => $none,
                ModuleEnum::RESOURCE_REQUESTS->value => $viewAndCreate,
            ],
            RoleEnum::VIEWER->value => [
                ModuleEnum::ITEMS->value => $viewOnly,
                ModuleEnum::CATEGORIES->value => $viewOnly,
                ModuleEnum::LOCATIONS->value => $viewOnly,
                ModuleEnum::SUPPLIERS->value => $viewOnly,
                ModuleEnum::MOVEMENTS->value => $viewOnly,
                ModuleEnum::USERS->value => $none,
                ModuleEnum::DASHBOARD->value => $viewOnly,
                ModuleEnum::BULK_IMPORTS->value => $none,
                ModuleEnum::RESOURCE_REQUESTS->value => $viewAndCreate,
            ],
        ];

        // These 17 modules were previously gated only by fixed roles at the route
        // level (read open to every authenticated role; write via
        // role:admin,editor,bodeguero; delete via role:admin). Seeding "view" as
        // true for every role here reproduces that same open-read behavior now
        // that it also flows through the permission table, so enabling the
        // "view" middleware on their routes changes nothing until an admin
        // explicitly edits the matrix. create/edit mirror the existing
        // role:admin,editor,bodeguero write groups; delete stays admin-only.
        foreach ([
            ModuleEnum::CALENDAR, ModuleEnum::ITEM_SERIALS, ModuleEnum::ITEM_LOTS, ModuleEnum::TRANSFERS,
            ModuleEnum::WORK_ORDERS, ModuleEnum::TOOL_LOANS, ModuleEnum::WARRANTY_CLAIMS,
            ModuleEnum::PURCHASE_ORDERS, ModuleEnum::PHYSICAL_COUNTS, ModuleEnum::ALERTS,
            ModuleEnum::REPORTS, ModuleEnum::KPIS, ModuleEnum::TECHNICIANS, ModuleEnum::CREWS,
            ModuleEnum::VEHICLES, ModuleEnum::PROJECTS, ModuleEnum::CLIENTS,
        ] as $module) {
            $matrix[RoleEnum::ADMIN->value][$module->value] = $full;
            $matrix[RoleEnum::EDITOR->value][$module->value] = $noDelete;
            $matrix[RoleEnum::BODEGUERO->value][$module->value] = $noDelete;
            $matrix[RoleEnum::VIEWER->value][$module->value] = $viewOnly;
        }

        // Sensitive admin-only sections: hard-locked to role===admin at the route
        // level today (unchanged), so only admin gets any access here too.
        foreach ([ModuleEnum::DATABASE, ModuleEnum::PERMISSIONS, ModuleEnum::AUDIT] as $module) {
            $matrix[RoleEnum::ADMIN->value][$module->value] = $full;
            $matrix[RoleEnum::EDITOR->value][$module->value] = $none;
            $matrix[RoleEnum::BODEGUERO->value][$module->value] = $none;
            $matrix[RoleEnum::VIEWER->value][$module->value] = $none;
        }

        return $matrix;
    }
}
