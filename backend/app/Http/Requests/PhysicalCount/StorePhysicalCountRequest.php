<?php

namespace App\Http\Requests\PhysicalCount;

use App\Enums\PhysicalCountTypeEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePhysicalCountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'code' => ['nullable', 'string', 'max:255', 'unique:physical_counts,code'],
            'count_type' => ['required', Rule::in(PhysicalCountTypeEnum::values())],
            'holder_id' => ['nullable', 'uuid', 'exists:inventory_holders,id'],

            'items' => ['required', 'array', 'min:1'],
            'items.*.item_id' => ['required', 'uuid', 'exists:items,id'],
            'items.*.serial_id' => ['nullable', 'uuid', 'exists:item_serials,id'],
            'items.*.lot_id' => ['nullable', 'uuid', 'exists:item_lots,id'],
            'items.*.expected_quantity' => ['required', 'numeric', 'min:0'],
            'items.*.counted_quantity' => ['required', 'numeric', 'min:0'],
        ];
    }
}
