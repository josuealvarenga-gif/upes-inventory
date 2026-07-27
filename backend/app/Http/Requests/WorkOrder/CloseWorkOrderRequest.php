<?php

namespace App\Http\Requests\WorkOrder;

use Illuminate\Foundation\Http\FormRequest;

class CloseWorkOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'materials_used' => ['sometimes', 'array'],
            'materials_used.*.item_id' => ['required_with:materials_used', 'uuid', 'exists:items,id'],
            'materials_used.*.quantity' => ['required_with:materials_used', 'integer', 'min:1'],
            'materials_used.*.holder_id' => ['required_with:materials_used', 'uuid', 'exists:inventory_holders,id'],
            'materials_used.*.lot_id' => ['nullable', 'uuid', 'exists:item_lots,id'],
            'materials_used.*.serial_id' => ['nullable', 'uuid', 'exists:item_serials,id'],
        ];
    }
}
