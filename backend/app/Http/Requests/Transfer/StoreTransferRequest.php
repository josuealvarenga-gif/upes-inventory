<?php

namespace App\Http\Requests\Transfer;

use Illuminate\Foundation\Http\FormRequest;

class StoreTransferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'item_id' => ['required', 'uuid', 'exists:items,id'],
            'from_holder_id' => ['required', 'uuid', 'exists:inventory_holders,id'],
            'to_holder_id' => ['required', 'uuid', 'different:from_holder_id', 'exists:inventory_holders,id'],
            'serial_id' => ['nullable', 'uuid', 'exists:item_serials,id'],
            'lot_id' => ['nullable', 'uuid', 'exists:item_lots,id'],
            'quantity' => ['required_without_all:serial_id,lot_id', 'nullable', 'numeric', 'min:0.01'],
        ];
    }
}
