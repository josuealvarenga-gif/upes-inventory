<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'sku' => $this->sku,
            'barcode' => $this->barcode,
            'name' => $this->name,
            'brand' => $this->brand,
            'model' => $this->model,
            'description' => $this->description,
            'image_path' => $this->image_path,
            'type' => $this->type?->value,
            'type_label' => $this->type?->label(),
            'unit' => $this->unit,
            'purchase_unit' => $this->purchase_unit,
            'purchase_to_base_factor' => (float) $this->purchase_to_base_factor,
            'quantity' => $this->quantity,
            'min_stock' => $this->min_stock,
            'max_stock' => $this->max_stock,
            'reorder_point' => $this->reorder_point,
            'unit_price' => (float) $this->unit_price,
            'total_value' => (float) $this->unit_price * $this->quantity,
            'warranty_months' => $this->warranty_months,
            'estimated_lifetime_months' => $this->estimated_lifetime_months,
            'bin_location' => $this->bin_location,
            'is_low_stock' => $this->quantity <= $this->min_stock,
            'needs_reorder' => $this->reorder_point !== null && $this->quantity <= $this->reorder_point,
            'is_active' => $this->is_active,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'location' => new LocationResource($this->whenLoaded('location')),
            'supplier' => new SupplierResource($this->whenLoaded('supplier')),
            'category_id' => $this->category_id,
            'location_id' => $this->location_id,
            'supplier_id' => $this->supplier_id,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
