<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Permission\UpdateRolePermissionsRequest;
use App\Models\User;
use App\Services\PermissionService;
use Illuminate\Http\JsonResponse;

class UserPermissionController extends Controller
{
    public function __construct(private readonly PermissionService $permissions)
    {
    }

    public function show(string $user): JsonResponse
    {
        $record = User::findOrFail($user);

        return response()->json([
            'user_id' => $record->id,
            'role' => $record->role->value,
            'permissions' => $this->permissions->getMatrixForUser($record),
        ]);
    }

    public function update(UpdateRolePermissionsRequest $request, string $user): JsonResponse
    {
        $record = User::findOrFail($user);
        $matrix = $this->permissions->updateMatrixForUser($record, $request->validated('permissions'));

        return response()->json([
            'user_id' => $record->id,
            'role' => $record->role->value,
            'permissions' => $matrix,
            'message' => 'Permisos del usuario actualizados correctamente.',
        ]);
    }
}
