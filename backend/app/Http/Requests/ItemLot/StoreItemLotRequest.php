<?php

namespace App\Http\Requests\ItemLot;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreItemLotRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'item_id' => ['required', 'uuid', 'exists:items,id'],
            'lot_code' => [
                'required', 'string', 'max:100',
                Rule::unique('item_lots', 'lot_code')->where(fn ($query) => $query->where('item_id', $this->input('item_id'))),
            ],
            'quantity' => ['required', 'numeric', 'min:0'],
            'supplier_id' => ['nullable', 'uuid', 'exists:suppliers,id'],
            'received_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date'],
            'unit_cost' => ['required', 'numeric', 'min:0'],
            'current_holder_id' => ['nullable', 'uuid', 'exists:inventory_holders,id'],
            'bin_location' => ['nullable', 'string', 'max:100'],
        ];
    }
}
