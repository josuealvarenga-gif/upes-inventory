<?php

namespace App\Http\Requests\Permission;

use App\Enums\ModuleEnum;
use App\Enums\PermissionActionEnum;
use Illuminate\Foundation\Http\FormRequest;

class UpdateRolePermissionsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'permissions' => ['required', 'array'],
        ];

        foreach (ModuleEnum::values() as $module) {
            $rules["permissions.{$module}"] = ['sometimes', 'array'];

            foreach (PermissionActionEnum::values() as $action) {
                $rules["permissions.{$module}.{$action}"] = ['sometimes', 'boolean'];
            }
        }

        return $rules;
    }
}
