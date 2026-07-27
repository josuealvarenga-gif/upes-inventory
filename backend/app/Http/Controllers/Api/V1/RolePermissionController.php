<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\RoleEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Permission\UpdateRolePermissionsRequest;
use App\Services\PermissionService;
use Illuminate\Http\JsonResponse;

class RolePermissionController extends Controller
{
    public function __construct(private readonly PermissionService $permissions)
    {
    }

    public function show(string $role): JsonResponse
    {
        $this->assertValidRole($role);

        return response()->json([
            'role' => $role,
            'permissions' => $this->permissions->getMatrixForRole($role),
        ]);
    }

    public function update(UpdateRolePermissionsRequest $request, string $role): JsonResponse
    {
        $this->assertValidRole($role);

        $matrix = $this->permissions->updateMatrixForRole($role, $request->validated('permissions'));

        return response()->json([
            'role' => $role,
            'permissions' => $matrix,
            'message' => 'Permisos actualizados correctamente.',
        ]);
    }

    private function assertValidRole(string $role): void
    {
        if (! in_array($role, RoleEnum::values(), true)) {
            abort(404, 'El rol indicado no existe.');
        }
    }
}
