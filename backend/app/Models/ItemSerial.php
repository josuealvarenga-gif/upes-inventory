<?php

namespace App\Models;

use App\Enums\SerialStatusEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ItemSerial extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'item_id',
        'serial_number',
        'purchase_date',
        'supplier_id',
        'current_holder_id',
        'client_id',
        'installation_address',
        'technician_id',
        'warranty_expires_at',
        'bin_location',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'purchase_date' => 'date',
            'warranty_expires_at' => 'date',
            'status' => SerialStatusEnum::class,
        ];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function currentHolder(): BelongsTo
    {
        return $this->belongsTo(InventoryHolder::class, 'current_holder_id');
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function technician(): BelongsTo
    {
        return $this->belongsTo(Technician::class);
    }

    public function movements(): HasMany
    {
        return $this->hasMany(StockMovement::class, 'serial_id');
    }

    public function transfers(): HasMany
    {
        return $this->hasMany(Transfer::class, 'serial_id');
    }

    public function warrantyClaims(): HasMany
    {
        return $this->hasMany(WarrantyClaim::class, 'item_serial_id');
    }

    public function toolLoans(): HasMany
    {
        return $this->hasMany(ToolLoan::class, 'serial_id');
    }
}
