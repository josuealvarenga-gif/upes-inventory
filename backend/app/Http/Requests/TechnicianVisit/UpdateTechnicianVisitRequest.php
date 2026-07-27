<?php

namespace App\Http\Requests\TechnicianVisit;

use App\Enums\TechnicianVisitStatusEnum;
use App\Enums\TechnicianVisitTypeEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTechnicianVisitRequest extends FormRequest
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
            'visit_type' => ['sometimes', Rule::in(TechnicianVisitTypeEnum::values())],
            'scheduled_at' => ['sometimes', 'date'],
            'status' => ['sometimes', Rule::in(TechnicianVisitStatusEnum::values())],
            'notes' => ['nullable', 'string'],
        ];
    }
}
