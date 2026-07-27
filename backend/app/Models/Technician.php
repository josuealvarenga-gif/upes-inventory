<?php

namespace App\Models;

use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Technician extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'user_id',
        'crew_id',
        'name',
        'phone',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function crew(): BelongsTo
    {
        return $this->belongsTo(Crew::class);
    }

    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class, 'assigned_technician_id');
    }

    public function holder(): HasOne
    {
        return $this->hasOne(InventoryHolder::class);
    }

    public function toolLoans(): HasMany
    {
        return $this->hasMany(ToolLoan::class);
    }

    protected static function booted(): void
    {
        static::created(function (self $technician) {
            InventoryHolder::query()->firstOrCreate(
                ['technician_id' => $technician->id],
                ['holder_type' => 'tecnico']
            );
        });
    }
}
