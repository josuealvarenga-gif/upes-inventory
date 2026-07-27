<?php

namespace App\Services;

use App\Enums\SerialStatusEnum;
use App\Enums\TransferStatusEnum;
use App\Exceptions\ConflictException;
use App\Models\InventoryHolder;
use App\Models\ItemLot;
use App\Models\ItemSerial;
use App\Models\Transfer;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class TransferService
{
    private const RELATIONS = ['item', 'fromHolder', 'toHolder', 'serial', 'lot', 'user'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return Transfer::query()
            ->with(self::RELATIONS)
            ->when($filters['item_id'] ?? null, fn (Builder $q, $v) => $q->where('item_id', $v))
            ->when($filters['from_holder_id'] ?? null, fn (Builder $q, $v) => $q->where('from_holder_id', $v))
            ->when($filters['to_holder_id'] ?? null, fn (Builder $q, $v) => $q->where('to_holder_id', $v))
            ->latest('transferred_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Move a serialized unit or a (possibly partial) lot quantity from one holder to
     * another, supporting chains such as Bodega Central -> Bodega Regional -> Vehículo
     * -> Técnico -> Cliente.
     */
    public function create(array $data, User $user): Transfer
    {
        return DB::transaction(function () use ($data, $user) {
            InventoryHolder::findOrFail($data['from_holder_id']);
            InventoryHolder::findOrFail($data['to_holder_id']);

            $quantity = isset($data['quantity']) ? (float) $data['quantity'] : null;

            if (! empty($data['serial_id'])) {
                $this->moveSerial($data['serial_id'], $data['to_holder_id']);
            }

            if (! empty($data['lot_id'])) {
                $quantity = $this->moveLot($data['lot_id'], $data['to_holder_id'], $quantity);
            }

            $transfer = Transfer::create([
                'item_id' => $data['item_id'],
                'from_holder_id' => $data['from_holder_id'],
                'to_holder_id' => $data['to_holder_id'],
                'serial_id' => $data['serial_id'] ?? null,
                'lot_id' => $data['lot_id'] ?? null,
                'quantity' => $quantity,
                'status' => TransferStatusEnum::COMPLETADA->value,
                'user_id' => $user->id,
                'transferred_at' => now(),
            ]);

            return $transfer->fresh(self::RELATIONS);
        });
    }

    private function moveSerial(string $serialId, string $toHolderId): void
    {
        /** @var ItemSerial $serial */
        $serial = ItemSerial::lockForUpdate()->findOrFail($serialId);

        $serial->current_holder_id = $toHolderId;

        if (in_array($serial->status, [SerialStatusEnum::EN_BODEGA, SerialStatusEnum::ASIGNADO], true)) {
            $serial->status = SerialStatusEnum::ASIGNADO->value;
        }

        $serial->save();
    }

    /**
     * Moves the given quantity out of the lot into the destination holder, splitting the
     * lot into a new row when only part of it is transferred. Returns the quantity moved.
     */
    private function moveLot(string $lotId, string $toHolderId, ?float $quantity): float
    {
        /** @var ItemLot $lot */
        $lot = ItemLot::lockForUpdate()->findOrFail($lotId);
        $quantity ??= (float) $lot->quantity;

        if ($quantity > (float) $lot->quantity) {
            throw new ConflictException('La cantidad a transferir excede la disponible en el lote.');
        }

        if ($quantity >= (float) $lot->quantity) {
            $lot->current_holder_id = $toHolderId;
            $lot->save();

            return $quantity;
        }

        $lot->quantity = (float) $lot->quantity - $quantity;
        $lot->save();

        ItemLot::create([
            'item_id' => $lot->item_id,
            'lot_code' => $lot->lot_code,
            'quantity' => $quantity,
            'supplier_id' => $lot->supplier_id,
            'received_at' => $lot->received_at,
            'expires_at' => $lot->expires_at,
            'unit_cost' => $lot->unit_cost,
            'current_holder_id' => $toHolderId,
        ]);

        return $quantity;
    }
}
