<?php

namespace App\Http\Requests\BulkImport;

use Illuminate\Foundation\Http\FormRequest;

class ConfirmBulkImportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'bulk_import_id' => ['required', 'uuid', 'exists:bulk_imports,id'],
        ];
    }
}
