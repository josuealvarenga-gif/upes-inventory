<?php

namespace App\Http\Requests\ItemLot;

use Illuminate\Foundation\Http\FormRequest;

class UpdateItemLotRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'quantity' => ['sometimes', 'numeric', 'min:0'],
            'expires_at' => ['nullable', 'date'],
            'unit_cost' => ['sometimes', 'numeric', 'min:0'],
            'current_holder_id' => ['nullable', 'uuid', 'exists:inventory_holders,id'],
            'bin_location' => ['nullable', 'string', 'max:100'],
        ];
    }
}
