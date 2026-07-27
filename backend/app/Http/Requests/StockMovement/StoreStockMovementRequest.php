<?php

namespace App\Http\Requests\StockMovement;

use App\Enums\MovementSubtypeEnum;
use App\Enums\MovementTypeEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStockMovementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'item_id' => ['required', 'uuid', 'exists:items,id'],
            'type' => ['required', Rule::in(MovementTypeEnum::values())],
            'subtype' => ['nullable', Rule::in(MovementSubtypeEnum::values())],
            'quantity' => ['required', 'integer', 'min:0'],
            'note' => ['nullable', 'string', 'max:500'],

            'supplier_id' => ['nullable', 'uuid', 'exists:suppliers,id'],
            'invoice_number' => ['nullable', 'string', 'max:100'],
            'purchase_order_number' => ['nullable', 'string', 'max:100'],
            'purchase_order_id' => ['nullable', 'uuid', 'exists:purchase_orders,id'],
            'lot_id' => ['nullable', 'uuid', 'exists:item_lots,id'],
            'serial_id' => ['nullable', 'uuid', 'exists:item_serials,id'],
            'holder_id' => ['nullable', 'uuid', 'exists:inventory_holders,id'],
            'technician_id' => ['nullable', 'uuid', 'exists:technicians,id'],
            'crew_id' => ['nullable', 'uuid', 'exists:crews,id'],
            'vehicle_id' => ['nullable', 'uuid', 'exists:vehicles,id'],
            'project_id' => ['nullable', 'uuid', 'exists:projects,id'],
            'work_order_id' => ['nullable', 'uuid', 'exists:work_orders,id'],
            'client_id' => ['nullable', 'uuid', 'exists:clients,id'],
        ];
    }
}
