<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Location extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'name',
        'description',
        'type',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(Item::class);
    }

    public function holder(): HasOne
    {
        return $this->hasOne(InventoryHolder::class);
    }

    protected static function booted(): void
    {
        static::saved(function (self $location) {
            if (! in_array($location->type, ['bodega_central', 'bodega_regional'], true)) {
                return;
            }

            InventoryHolder::query()->firstOrCreate(
                ['location_id' => $location->id],
                ['holder_type' => $location->type]
            );
        });
    }
}
