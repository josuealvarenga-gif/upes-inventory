<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Vehicle extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'plate',
        'brand',
        'model',
        'assigned_technician_id',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function assignedTechnician(): BelongsTo
    {
        return $this->belongsTo(Technician::class, 'assigned_technician_id');
    }

    public function holder(): HasOne
    {
        return $this->hasOne(InventoryHolder::class);
    }

    protected static function booted(): void
    {
        static::created(function (self $vehicle) {
            InventoryHolder::query()->firstOrCreate(
                ['vehicle_id' => $vehicle->id],
                ['holder_type' => 'vehiculo']
            );
        });
    }
}
