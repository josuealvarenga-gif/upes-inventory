<?php

namespace App\Http\Requests\Attachment;

use App\Services\AttachmentService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAttachmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'attachable_type' => ['required', 'string', Rule::in(AttachmentService::ALLOWED_TYPES)],
            'attachable_id' => ['required', 'uuid'],
            'file' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,xlsx,docx', 'max:10240'],
        ];
    }
}
