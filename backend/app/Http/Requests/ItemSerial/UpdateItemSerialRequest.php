<?php

namespace App\Http\Requests\ItemSerial;

use App\Enums\SerialStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateItemSerialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'bin_location' => ['nullable', 'string', 'max:100'],
            'warranty_expires_at' => ['nullable', 'date'],
            'status' => ['sometimes', Rule::in(SerialStatusEnum::values())],
            'current_holder_id' => ['nullable', 'uuid', 'exists:inventory_holders,id'],
            'client_id' => ['nullable', 'uuid', 'exists:clients,id'],
            'technician_id' => ['nullable', 'uuid', 'exists:technicians,id'],
            'installation_address' => ['nullable', 'string'],
        ];
    }
}
