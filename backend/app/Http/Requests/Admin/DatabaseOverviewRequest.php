<?php

namespace App\Http\Requests\Admin;

use App\Enums\MovementTypeEnum;
use App\Enums\RoleEnum;
use App\Services\DatabaseOverviewService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DatabaseOverviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'table' => ['required', Rule::in(DatabaseOverviewService::TABLES)],
            'search' => ['nullable', 'string', 'max:255'],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date'],
            'sort_by' => ['nullable', 'string', 'max:50'],
            'sort_dir' => ['nullable', Rule::in(['asc', 'desc'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],

            // users
            'role' => ['nullable', Rule::in(RoleEnum::values())],

            // items
            'category_id' => ['nullable', 'uuid'],
            'location_id' => ['nullable', 'uuid'],
            'supplier_id' => ['nullable', 'uuid'],
            'low_stock' => ['nullable', 'boolean'],

            // stock_movements
            'type' => ['nullable', Rule::in(MovementTypeEnum::values())],
            'user_id' => ['nullable', 'uuid'],
            'item_id' => ['nullable', 'uuid'],
        ];
    }
}
