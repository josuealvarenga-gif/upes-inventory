<?php

namespace App\Models;

use App\Enums\AlertTypeEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Alert extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'type',
        'message',
        'item_id',
        'serial_id',
        'project_id',
        'is_read',
    ];

    protected function casts(): array
    {
        return [
            'type' => AlertTypeEnum::class,
            'is_read' => 'boolean',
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

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}
