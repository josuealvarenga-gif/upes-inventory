<?php

namespace App\Http\Requests\PurchaseOrder;

use App\Enums\PurchaseOrderStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePurchaseOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'number' => ['required', 'string', 'max:255', 'unique:purchase_orders,number'],
            'supplier_id' => ['required', 'uuid', 'exists:suppliers,id'],
            'status' => ['sometimes', Rule::in(PurchaseOrderStatusEnum::values())],
            'ordered_at' => ['nullable', 'date'],
            'expected_at' => ['nullable', 'date'],

            'items' => ['required', 'array', 'min:1'],
            'items.*.item_id' => ['required', 'uuid', 'exists:items,id'],
            'items.*.quantity_ordered' => ['required', 'numeric', 'min:0.01'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
        ];
    }
}
