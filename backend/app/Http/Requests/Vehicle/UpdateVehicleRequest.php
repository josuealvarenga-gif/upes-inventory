<?php

namespace App\Http\Requests\Vehicle;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateVehicleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'plate' => ['sometimes', 'required', 'string', 'max:20', Rule::unique('vehicles', 'plate')->ignore($this->route('vehicle'))],
            'brand' => ['nullable', 'string', 'max:255'],
            'model' => ['nullable', 'string', 'max:255'],
            'assigned_technician_id' => ['nullable', 'uuid', 'exists:technicians,id'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
