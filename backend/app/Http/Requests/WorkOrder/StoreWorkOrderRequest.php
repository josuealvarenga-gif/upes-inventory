<?php

namespace App\Http\Requests\WorkOrder;

use App\Enums\WorkOrderStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreWorkOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'number' => ['required', 'string', 'max:255', 'unique:work_orders,number'],
            'client_id' => ['nullable', 'uuid', 'exists:clients,id'],
            'address' => ['nullable', 'string'],
            'service_type' => ['nullable', 'string', 'max:50'],
            'status' => ['sometimes', Rule::in(WorkOrderStatusEnum::values())],
            'scheduled_date' => ['nullable', 'date'],
        ];
    }
}
