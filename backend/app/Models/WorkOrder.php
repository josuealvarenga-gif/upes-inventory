<?php

namespace App\Models;

use App\Enums\TechnicianVisitStatusEnum;
use App\Enums\TechnicianVisitTypeEnum;
use App\Enums\WorkOrderStatusEnum;
use App\Models\Concerns\Auditable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class WorkOrder extends Model
{
    use Auditable;
    use HasFactory;
    use HasUuids;

    protected $keyType = 'string';

    protected $fillable = [
        'number',
        'client_id',
        'address',
        'service_type',
        'status',
        'scheduled_date',
    ];

    protected function casts(): array
    {
        return [
            'status' => WorkOrderStatusEnum::class,
            'scheduled_date' => 'date',
        ];
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function stockMovements(): HasMany
    {
        return $this->hasMany(StockMovement::class);
    }

    public function attachments(): MorphMany
    {
        return $this->morphMany(Attachment::class, 'attachable');
    }

    public function technicianVisit(): HasOne
    {
        return $this->hasOne(TechnicianVisit::class);
    }

    /**
     * Keeps a technician_visits row in sync with this work order's schedule/status, so it
     * shows up on the calendar without any manual step. Only fields owned by the work order
     * (client, address, derived visit type, and a status projection) are overwritten — the
     * visit's own technician_id/notes (set from the calendar UI) are left untouched.
     */
    protected static function booted(): void
    {
        static::saved(function (self $workOrder) {
            if (! $workOrder->scheduled_date) {
                return;
            }

            TechnicianVisit::query()->updateOrCreate(
                ['work_order_id' => $workOrder->id],
                [
                    'client_id' => $workOrder->client_id,
                    'address' => $workOrder->address,
                    'visit_type' => TechnicianVisitTypeEnum::fromFreeText($workOrder->service_type)->value,
                    'scheduled_at' => $workOrder->scheduled_date->format('Y-m-d').' 08:00:00',
                    'status' => match ($workOrder->status) {
                        WorkOrderStatusEnum::COMPLETADA => TechnicianVisitStatusEnum::COMPLETADA->value,
                        WorkOrderStatusEnum::CANCELADA => TechnicianVisitStatusEnum::CANCELADA->value,
                        default => TechnicianVisitStatusEnum::PROGRAMADA->value,
                    },
                ]
            );
        });
    }
}
