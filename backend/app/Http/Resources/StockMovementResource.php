<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StockMovementResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type?->value,
            'type_label' => $this->type?->label(),
            'subtype' => $this->subtype?->value,
            'subtype_label' => $this->subtype?->label(),
            'quantity' => $this->quantity,
            'previous_quantity' => $this->previous_quantity,
            'new_quantity' => $this->new_quantity,
            'note' => $this->note,
            'invoice_number' => $this->invoice_number,
            'purchase_order_number' => $this->purchase_order_number,
            'item' => new ItemResource($this->whenLoaded('item')),
            'user' => new UserResource($this->whenLoaded('user')),
            'supplier' => new SupplierResource($this->whenLoaded('supplier')),
            'lot' => $this->whenLoaded('lot', fn () => $this->lot ? ['id' => $this->lot->id, 'lot_code' => $this->lot->lot_code] : null),
            'serial' => $this->whenLoaded('serial', fn () => $this->serial ? ['id' => $this->serial->id, 'serial_number' => $this->serial->serial_number] : null),
            'holder' => $this->whenLoaded('holder', fn () => $this->holder ? ['id' => $this->holder->id, 'holder_type' => $this->holder->holder_type?->value, 'name' => $this->holder->displayName()] : null),
            'technician' => $this->whenLoaded('technician', fn () => $this->technician ? ['id' => $this->technician->id, 'name' => $this->technician->name] : null),
            'crew' => $this->whenLoaded('crew', fn () => $this->crew ? ['id' => $this->crew->id, 'name' => $this->crew->name] : null),
            'vehicle' => $this->whenLoaded('vehicle', fn () => $this->vehicle ? ['id' => $this->vehicle->id, 'plate' => $this->vehicle->plate] : null),
            'project' => $this->whenLoaded('project', fn () => $this->project ? ['id' => $this->project->id, 'name' => $this->project->name] : null),
            'work_order' => $this->whenLoaded('workOrder', fn () => $this->workOrder ? ['id' => $this->workOrder->id, 'number' => $this->workOrder->number] : null),
            'client' => $this->whenLoaded('client', fn () => $this->client ? ['id' => $this->client->id, 'name' => $this->client->name] : null),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
