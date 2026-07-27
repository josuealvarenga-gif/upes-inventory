<?php

namespace App\Http\Requests\WarrantyClaim;

use Illuminate\Foundation\Http\FormRequest;

class StoreWarrantyClaimRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'item_serial_id' => ['required', 'uuid', 'exists:item_serials,id'],
            'reported_at' => ['required', 'date'],
            'supplier_id' => ['nullable', 'uuid', 'exists:suppliers,id'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
