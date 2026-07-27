<?php

namespace App\Http\Requests\WorkOrder;

use App\Enums\WorkOrderStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateWorkOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'number' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('work_orders', 'number')->ignore($this->route('workOrder'))],
            'client_id' => ['nullable', 'uuid', 'exists:clients,id'],
            'address' => ['nullable', 'string'],
            'service_type' => ['nullable', 'string', 'max:50'],
            'status' => ['sometimes', Rule::in(WorkOrderStatusEnum::values())],
            'scheduled_date' => ['nullable', 'date'],
        ];
    }
}
