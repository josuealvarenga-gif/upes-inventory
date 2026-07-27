<?php

namespace App\Http\Requests\Label;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BatchLabelRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'items' => ['required', 'array', 'min:1'],
            'items.*.type' => ['required', Rule::in(['serial', 'lot'])],
            'items.*.id' => ['required', 'uuid'],
            'items.*.format' => ['required', Rule::in(['qrcode', 'barcode'])],
        ];
    }
}
