<?php

namespace App\Http\Requests\TechnicianVisit;

use App\Enums\TechnicianVisitTypeEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTechnicianVisitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'technician_id' => ['nullable', 'uuid', 'exists:technicians,id'],
            'client_id' => ['nullable', 'uuid', 'exists:clients,id'],
            'address' => ['nullable', 'string', 'max:255'],
            'visit_type' => ['required', Rule::in(TechnicianVisitTypeEnum::values())],
            'scheduled_at' => ['required', 'date'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
