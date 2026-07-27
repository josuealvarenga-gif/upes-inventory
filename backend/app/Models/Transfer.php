<?php

namespace App\Models;

use App\Enums\TransferStatusEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Transfer extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'item_id',
        'from_holder_id',
        'to_holder_id',
        'serial_id',
        'lot_id',
        'quantity',
        'status',
        'user_id',
        'transferred_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => TransferStatusEnum::class,
            'quantity' => 'decimal:2',
            'transferred_at' => 'datetime',
        ];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function fromHolder(): BelongsTo
    {
        return $this->belongsTo(InventoryHolder::class, 'from_holder_id');
    }

    public function toHolder(): BelongsTo
    {
        return $this->belongsTo(InventoryHolder::class, 'to_holder_id');
    }

    public function serial(): BelongsTo
    {
        return $this->belongsTo(ItemSerial::class, 'serial_id');
    }

    public function lot(): BelongsTo
    {
        return $this->belongsTo(ItemLot::class, 'lot_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function attachments(): MorphMany
    {
        return $this->morphMany(Attachment::class, 'attachable');
    }
}
