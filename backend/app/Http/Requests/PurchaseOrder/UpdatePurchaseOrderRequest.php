<?php

namespace App\Http\Requests\PurchaseOrder;

use App\Enums\PurchaseOrderStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePurchaseOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'supplier_id' => ['sometimes', 'uuid', 'exists:suppliers,id'],
            'status' => ['sometimes', Rule::in(PurchaseOrderStatusEnum::values())],
            'ordered_at' => ['nullable', 'date'],
            'expected_at' => ['nullable', 'date'],

            'items' => ['sometimes', 'array', 'min:1'],
            'items.*.id' => ['nullable', 'uuid', 'exists:purchase_order_items,id'],
            'items.*.item_id' => ['required_with:items', 'uuid', 'exists:items,id'],
            'items.*.quantity_ordered' => ['required_with:items', 'numeric', 'min:0.01'],
            'items.*.unit_price' => ['required_with:items', 'numeric', 'min:0'],
        ];
    }
}
