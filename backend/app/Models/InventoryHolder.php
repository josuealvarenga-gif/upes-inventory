<?php

namespace App\Models;

use App\Enums\HolderTypeEnum;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InventoryHolder extends Model
{
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'holder_type',
        'location_id',
        'vehicle_id',
        'technician_id',
        'project_id',
    ];

    protected function casts(): array
    {
        return [
            'holder_type' => HolderTypeEnum::class,
        ];
    }

    public function location(): BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function technician(): BelongsTo
    {
        return $this->belongsTo(Technician::class);
    }

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function serials(): HasMany
    {
        return $this->hasMany(ItemSerial::class, 'current_holder_id');
    }

    public function lots(): HasMany
    {
        return $this->hasMany(ItemLot::class, 'current_holder_id');
    }

    public function transfersIn(): HasMany
    {
        return $this->hasMany(Transfer::class, 'to_holder_id');
    }

    public function transfersOut(): HasMany
    {
        return $this->hasMany(Transfer::class, 'from_holder_id');
    }

    public function displayName(): string
    {
        return match ($this->holder_type) {
            HolderTypeEnum::BODEGA_CENTRAL, HolderTypeEnum::BODEGA_REGIONAL => $this->location?->name ?? 'Bodega',
            HolderTypeEnum::VEHICULO => $this->vehicle?->plate ?? 'Vehículo',
            HolderTypeEnum::TECNICO => $this->technician?->name ?? 'Técnico',
            HolderTypeEnum::PROYECTO => $this->project?->name ?? 'Proyecto',
            default => 'Ubicación',
        };
    }
}
