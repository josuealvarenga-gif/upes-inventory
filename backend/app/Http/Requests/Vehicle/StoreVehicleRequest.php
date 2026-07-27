<?php

namespace App\Http\Requests\Vehicle;

use Illuminate\Foundation\Http\FormRequest;

class StoreVehicleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'plate' => ['required', 'string', 'max:20', 'unique:vehicles,plate'],
            'brand' => ['nullable', 'string', 'max:255'],
            'model' => ['nullable', 'string', 'max:255'],
            'assigned_technician_id' => ['nullable', 'uuid', 'exists:technicians,id'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
