<?php

namespace App\Models;

use App\Enums\ToolLoanStatusEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ToolLoan extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'item_id',
        'serial_id',
        'technician_id',
        'loaned_at',
        'expected_return_at',
        'returned_at',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'loaned_at' => 'datetime',
            'expected_return_at' => 'date',
            'returned_at' => 'datetime',
            'status' => ToolLoanStatusEnum::class,
        ];
    }

    public function item(): BelongsTo
    {
        return $this->belongsTo(Item::class);
    }

    public function serial(): BelongsTo
    {
        return $this->belongsTo(ItemSerial::class, 'serial_id');
    }

    public function technician(): BelongsTo
    {
        return $this->belongsTo(Technician::class);
    }
}
