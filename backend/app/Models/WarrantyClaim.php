<?php

namespace App\Models;

use App\Enums\WarrantyClaimStatusEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WarrantyClaim extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'item_serial_id',
        'reported_at',
        'supplier_id',
        'status',
        'replacement_serial_id',
        'notes',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'reported_at' => 'date',
            'status' => WarrantyClaimStatusEnum::class,
        ];
    }

    public function itemSerial(): BelongsTo
    {
        return $this->belongsTo(ItemSerial::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function replacementSerial(): BelongsTo
    {
        return $this->belongsTo(ItemSerial::class, 'replacement_serial_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
