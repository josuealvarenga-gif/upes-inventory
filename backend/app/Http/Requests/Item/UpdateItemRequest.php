<?php

namespace App\Http\Requests\Item;

use App\Enums\ProductTypeEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'sku' => ['sometimes', 'required', 'string', 'max:100', Rule::unique('items', 'sku')->ignore($this->route('item'))],
            'barcode' => ['nullable', 'string', 'max:100', Rule::unique('items', 'barcode')->ignore($this->route('item'))],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'brand' => ['nullable', 'string', 'max:100'],
            'model' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'image_path' => ['nullable', 'string', 'max:255'],
            'category_id' => ['sometimes', 'required', 'uuid', 'exists:categories,id'],
            'location_id' => ['sometimes', 'required', 'uuid', 'exists:locations,id'],
            'supplier_id' => ['nullable', 'uuid', 'exists:suppliers,id'],
            'type' => ['sometimes', 'required', Rule::in(ProductTypeEnum::values())],
            'unit' => ['sometimes', 'string', 'max:30'],
            'purchase_unit' => ['nullable', 'string', 'max:30'],
            'purchase_to_base_factor' => ['sometimes', 'numeric', 'min:0.0001'],
            'min_stock' => ['sometimes', 'integer', 'min:0'],
            'max_stock' => ['nullable', 'integer', 'min:0'],
            'reorder_point' => ['nullable', 'integer', 'min:0'],
            'unit_price' => ['sometimes', 'numeric', 'min:0'],
            'warranty_months' => ['nullable', 'integer', 'min:0'],
            'estimated_lifetime_months' => ['nullable', 'integer', 'min:0'],
            'bin_location' => ['nullable', 'string', 'max:100'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
