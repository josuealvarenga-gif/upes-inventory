<?php

namespace App\Http\Requests\ToolLoan;

use Illuminate\Foundation\Http\FormRequest;

class StoreToolLoanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'item_id' => ['required', 'uuid', 'exists:items,id'],
            'serial_id' => ['nullable', 'uuid', 'exists:item_serials,id'],
            'technician_id' => ['required', 'uuid', 'exists:technicians,id'],
            'expected_return_at' => ['required', 'date'],
        ];
    }
}
