<?php

namespace App\Services;

use App\Enums\MovementTypeEnum;
use App\Enums\PhysicalCountStatusEnum;
use App\Models\Attachment;
use App\Models\ItemLot;
use App\Models\PhysicalCount;
use App\Models\PhysicalCountItem;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class PhysicalCountService
{
    private const RELATIONS = ['holder', 'counter', 'items.item', 'items.serial', 'items.lot', 'items.attachments'];

    public function __construct(private readonly StockMovementService $stockMovements)
    {
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return PhysicalCount::query()
            ->with(self::RELATIONS)
            ->when($filters['status'] ?? null, fn (Builder $q, $v) => $q->where('status', $v))
            ->when($filters['count_type'] ?? null, fn (Builder $q, $v) => $q->where('count_type', $v))
            ->when($filters['holder_id'] ?? null, fn (Builder $q, $v) => $q->where('holder_id', $v))
            ->latest('started_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): PhysicalCount
    {
        return PhysicalCount::with(self::RELATIONS)->findOrFail($id);
    }

    public function create(array $data, User $user): PhysicalCount
    {
        return DB::transaction(function () use ($data, $user) {
            $count = PhysicalCount::create([
                'code' => $data['code'] ?? $this->generateCode(),
                'count_type' => $data['count_type'],
                'holder_id' => $data['holder_id'] ?? null,
                'status' => PhysicalCountStatusEnum::EN_PROCESO->value,
                'counted_by' => $user->id,
                'started_at' => now(),
            ]);

            foreach ($data['items'] as $item) {
                PhysicalCountItem::create([
                    'physical_count_id' => $count->id,
                    'item_id' => $item['item_id'],
                    'serial_id' => $item['serial_id'] ?? null,
                    'lot_id' => $item['lot_id'] ?? null,
                    'expected_quantity' => $item['expected_quantity'],
                    'counted_quantity' => $item['counted_quantity'],
                ]);
            }

            return $count->fresh(self::RELATIONS);
        });
    }

    private function generateCode(): string
    {
        $date = now()->format('Ymd');
        $sequence = PhysicalCount::query()
            ->whereDate('created_at', now()->toDateString())
            ->count() + 1;

        return sprintf('CONT-%s-%03d', $date, $sequence);
    }

    /**
     * Closes the count: for every distinct item whose counted quantity differs from what
     * was expected, registers ONE stock adjustment that sets the item's total quantity to
     * the sum of all counted lines for that item (a count can have several lines per item
     * when it spans multiple lots/serials, so lines are aggregated before adjusting —
     * calling register() once per line would silently overwrite earlier adjustments,
     * since "adjustment" sets the item's absolute quantity rather than adding a delta).
     * Lot-specific lines additionally sync that lot's own quantity to what was counted.
     */
    public function complete(string $id, User $user): PhysicalCount
    {
        return DB::transaction(function () use ($id, $user) {
            /** @var PhysicalCount $count */
            $count = PhysicalCount::with('items')->lockForUpdate()->findOrFail($id);

            foreach ($count->items->groupBy('item_id') as $itemId => $lines) {
                $totalCounted = $lines->sum(fn ($line) => (float) $line->counted_quantity);
                $totalExpected = $lines->sum(fn ($line) => (float) $line->expected_quantity);

                if ($totalCounted !== $totalExpected) {
                    $this->stockMovements->register(
                        $itemId,
                        MovementTypeEnum::ADJUSTMENT->value,
                        (int) round($totalCounted),
                        "Ajuste por conteo físico {$count->code}",
                        $user,
                        [
                            'physical_count_id' => $count->id,
                            'holder_id' => $count->holder_id,
                        ],
                    );
                }

                foreach ($lines as $line) {
                    if ($line->lot_id) {
                        ItemLot::whereKey($line->lot_id)->update(['quantity' => $line->counted_quantity]);
                    }
                }
            }

            $count->status = PhysicalCountStatusEnum::COMPLETADO->value;
            $count->completed_at = now();
            $count->save();

            return $count->fresh(self::RELATIONS);
        });
    }

    public function addItemAttachment(string $countId, string $itemId, UploadedFile $file, User $user): Attachment
    {
        $item = PhysicalCountItem::where('physical_count_id', $countId)->findOrFail($itemId);

        $path = $file->store('attachments', 'public');

        return Attachment::create([
            'attachable_type' => 'physical_count_item',
            'attachable_id' => $item->id,
            'file_path' => $path,
            'file_name' => $file->getClientOriginalName(),
            'uploaded_by' => $user->id,
        ]);
    }
}
