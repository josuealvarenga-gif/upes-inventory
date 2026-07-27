<?php

namespace App\Models;

use App\Enums\ProductTypeEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Item extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;
    use SoftDeletes;

    protected $keyType = 'string';

    protected $fillable = [
        'sku',
        'barcode',
        'name',
        'brand',
        'model',
        'description',
        'image_path',
        'category_id',
        'location_id',
        'supplier_id',
        'type',
        'unit',
        'purchase_unit',
        'purchase_to_base_factor',
        'quantity',
        'min_stock',
        'max_stock',
        'reorder_point',
        'unit_price',
        'warranty_months',
        'estimated_lifetime_months',
        'bin_location',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'type' => ProductTypeEnum::class,
            'quantity' => 'integer',
            'min_stock' => 'integer',
            'max_stock' => 'integer',
            'reorder_point' => 'integer',
            'unit_price' => 'decimal:2',
            'purchase_to_base_factor' => 'decimal:4',
            'warranty_months' => 'integer',
            'estimated_lifetime_months' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    public function serials(): HasMany
    {
        return $this->hasMany(ItemSerial::class);
    }

    public function lots(): HasMany
    {
        return $this->hasMany(ItemLot::class);
    }

    public function isLowStock(): bool
    {
        return $this->quantity <= $this->min_stock;
    }

    public function isSerialized(): bool
    {
        return $this->type === ProductTypeEnum::EQUIPO;
    }

    public function isLotTracked(): bool
    {
        return $this->type === ProductTypeEnum::MATERIAL;
    }
}
