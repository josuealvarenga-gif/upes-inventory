<?php

namespace App\Services;

use App\Enums\MovementTypeEnum;
use App\Enums\SerialStatusEnum;
use App\Exceptions\ConflictException;
use App\Models\Item;
use App\Models\ItemLot;
use App\Models\ItemSerial;
use App\Models\StockMovement;
use App\Models\User;
use App\Repositories\Contracts\StockMovementRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class StockMovementService
{
    private const CONTEXT_FIELDS = [
        'subtype', 'supplier_id', 'invoice_number', 'purchase_order_number', 'purchase_order_id',
        'lot_id', 'serial_id', 'holder_id', 'technician_id', 'crew_id', 'vehicle_id',
        'project_id', 'work_order_id', 'client_id', 'physical_count_id',
    ];

    public function __construct(private readonly StockMovementRepositoryInterface $movements)
    {
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return $this->movements->paginate($perPage, $filters);
    }

    public function kardex(string $itemId, array $filters, int $perPage): LengthAwarePaginator
    {
        return $this->movements->kardex($itemId, $filters, $perPage);
    }

    /**
     * Register a stock movement for an item and atomically update its quantity.
     * $context carries the optional entry/exit dimensions (subtype, supplier, holder,
     * technician, crew, vehicle, project, work order, client, lot/serial references, etc).
     */
    public function register(string $itemId, string $type, int $quantity, ?string $note, User $user, array $context = []): StockMovement
    {
        return DB::transaction(function () use ($itemId, $type, $quantity, $note, $user, $context) {
            /** @var Item $item */
            $item = Item::query()->lockForUpdate()->findOrFail($itemId);

            $previousQuantity = $item->quantity;
            $newQuantity = $this->calculateNewQuantity($previousQuantity, $type, $quantity);

            if ($newQuantity < 0) {
                throw new ConflictException('Stock insuficiente para completar la salida solicitada.');
            }

            $item->quantity = $newQuantity;
            $item->save();

            $movement = $this->movements->create(array_merge([
                'item_id' => $item->id,
                'user_id' => $user->id,
                'type' => $type,
                'quantity' => $quantity,
                'previous_quantity' => $previousQuantity,
                'new_quantity' => $newQuantity,
                'note' => $note,
            ], $this->filterContext($context)));

            $this->applySerialContext($context, $type);
            $this->applyLotContext($context, $type, $quantity);

            return $movement;
        });
    }

    private function filterContext(array $context): array
    {
        return array_intersect_key($context, array_flip(self::CONTEXT_FIELDS));
    }

    private function calculateNewQuantity(int $previous, string $type, int $quantity): int
    {
        return match (MovementTypeEnum::from($type)) {
            MovementTypeEnum::IN => $previous + $quantity,
            MovementTypeEnum::OUT => $previous - $quantity,
            MovementTypeEnum::ADJUSTMENT => $quantity,
        };
    }

    private function applySerialContext(array $context, string $type): void
    {
        if (empty($context['serial_id'])) {
            return;
        }

        $serial = ItemSerial::find($context['serial_id']);

        if (! $serial) {
            return;
        }

        $subtype = $context['subtype'] ?? null;

        $serial->fill(match (true) {
            $subtype === 'instalacion' => [
                'status' => SerialStatusEnum::INSTALADO->value,
                'client_id' => $context['client_id'] ?? $serial->client_id,
                'technician_id' => $context['technician_id'] ?? $serial->technician_id,
                'current_holder_id' => null,
            ],
            in_array($subtype, ['reparacion', 'garantia'], true) => [
                'status' => SerialStatusEnum::EN_REPARACION->value,
            ],
            $subtype === 'prestamo' => [
                'status' => SerialStatusEnum::ASIGNADO->value,
                'current_holder_id' => $context['holder_id'] ?? $serial->current_holder_id,
            ],
            in_array($subtype, ['baja', 'perdida', 'venta'], true) => [
                'status' => SerialStatusEnum::BAJA->value,
            ],
            $type === MovementTypeEnum::IN->value => [
                'status' => SerialStatusEnum::EN_BODEGA->value,
                'current_holder_id' => $context['holder_id'] ?? $serial->current_holder_id,
            ],
            default => [
                'current_holder_id' => $context['holder_id'] ?? $serial->current_holder_id,
            ],
        });

        $serial->save();
    }

    private function applyLotContext(array $context, string $type, int $quantity): void
    {
        if (empty($context['lot_id'])) {
            return;
        }

        $lot = ItemLot::find($context['lot_id']);

        if (! $lot) {
            return;
        }

        $delta = match (MovementTypeEnum::from($type)) {
            MovementTypeEnum::IN => $quantity,
            MovementTypeEnum::OUT => -$quantity,
            MovementTypeEnum::ADJUSTMENT => 0,
        };

        $lot->quantity = max(0, (float) $lot->quantity + $delta);

        if (! empty($context['holder_id'])) {
            $lot->current_holder_id = $context['holder_id'];
        }

        $lot->save();
    }
}
