<?php

namespace App\Http\Requests\BulkImport;

use Illuminate\Foundation\Http\FormRequest;

class UploadBulkImportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:20480'],
        ];
    }
}
