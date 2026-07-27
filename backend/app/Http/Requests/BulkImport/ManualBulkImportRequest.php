<?php

namespace App\Http\Requests\BulkImport;

use Illuminate\Foundation\Http\FormRequest;

class ManualBulkImportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'records' => ['required', 'array', 'min:1'],
        ];
    }
}
