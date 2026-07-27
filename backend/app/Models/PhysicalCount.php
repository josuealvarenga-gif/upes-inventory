<?php

namespace App\Models;

use App\Enums\PhysicalCountStatusEnum;
use App\Enums\PhysicalCountTypeEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PhysicalCount extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'code',
        'count_type',
        'holder_id',
        'status',
        'counted_by',
        'started_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'count_type' => PhysicalCountTypeEnum::class,
            'status' => PhysicalCountStatusEnum::class,
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function holder(): BelongsTo
    {
        return $this->belongsTo(InventoryHolder::class);
    }

    public function counter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'counted_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(PhysicalCountItem::class);
    }

    public function generatedMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class, 'physical_count_id');
    }
}
