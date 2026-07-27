<?php

namespace App\Http\Requests\ItemSerial;

use App\Enums\SerialStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreItemSerialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'item_id' => ['required', 'uuid', 'exists:items,id'],
            'serial_number' => ['required', 'string', 'max:255', 'unique:item_serials,serial_number'],
            'purchase_date' => ['nullable', 'date'],
            'supplier_id' => ['nullable', 'uuid', 'exists:suppliers,id'],
            'current_holder_id' => ['nullable', 'uuid', 'exists:inventory_holders,id'],
            'warranty_expires_at' => ['nullable', 'date'],
            'bin_location' => ['nullable', 'string', 'max:100'],
            'status' => ['sometimes', Rule::in(SerialStatusEnum::values())],
        ];
    }
}
