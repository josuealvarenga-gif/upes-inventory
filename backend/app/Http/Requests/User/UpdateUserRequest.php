<?php

namespace App\Http\Requests\User;

use App\Enums\OperationalRoleEnum;
use App\Enums\RoleEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($this->route('user'))],
            'phone' => ['sometimes', 'required', 'string', 'max:20'],
            'password' => ['sometimes', 'nullable', 'confirmed', Password::min(8)->mixedCase()->numbers()],
            'role' => ['sometimes', 'required', Rule::in(RoleEnum::values())],
            'is_active' => ['sometimes', 'boolean'],
            'operational_role' => ['sometimes', 'nullable', Rule::in(OperationalRoleEnum::values())],
            'crew_id' => ['sometimes', 'nullable', 'uuid', 'exists:crews,id'],
        ];
    }
}
