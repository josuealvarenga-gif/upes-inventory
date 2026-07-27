<?php

namespace App\Services;

use App\Enums\SerialStatusEnum;
use App\Enums\WarrantyClaimStatusEnum;
use App\Models\ItemSerial;
use App\Models\User;
use App\Models\WarrantyClaim;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class WarrantyClaimService
{
    private const RELATIONS = ['itemSerial.item', 'supplier', 'replacementSerial', 'creator'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return WarrantyClaim::query()
            ->with(self::RELATIONS)
            ->when($filters['status'] ?? null, fn (Builder $q, $v) => $q->where('status', $v))
            ->when($filters['item_serial_id'] ?? null, fn (Builder $q, $v) => $q->where('item_serial_id', $v))
            ->when($filters['supplier_id'] ?? null, fn (Builder $q, $v) => $q->where('supplier_id', $v))
            ->latest('reported_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): WarrantyClaim
    {
        return WarrantyClaim::with(self::RELATIONS)->findOrFail($id);
    }

    public function create(array $data, User $user): WarrantyClaim
    {
        $claim = WarrantyClaim::create([
            'item_serial_id' => $data['item_serial_id'],
            'reported_at' => $data['reported_at'],
            'supplier_id' => $data['supplier_id'] ?? null,
            'status' => WarrantyClaimStatusEnum::EN_PROCESO->value,
            'notes' => $data['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return $claim->fresh(self::RELATIONS);
    }

    /**
     * Resolves an RMA. On "reemplazado" with a replacement serial: the original unit is
     * decommissioned and the replacement unit is put back into warehouse stock. On
     * "reparado": the original unit simply returns to warehouse stock.
     */
    public function resolve(string $id, array $data): WarrantyClaim
    {
        return DB::transaction(function () use ($id, $data) {
            /** @var WarrantyClaim $claim */
            $claim = WarrantyClaim::lockForUpdate()->findOrFail($id);

            $status = $data['status'];
            $replacementSerialId = $data['replacement_serial_id'] ?? null;

            if ($status === WarrantyClaimStatusEnum::REEMPLAZADO->value) {
                $original = ItemSerial::find($claim->item_serial_id);
                if ($original) {
                    $original->status = SerialStatusEnum::BAJA->value;
                    $original->save();
                }

                if ($replacementSerialId) {
                    $replacement = ItemSerial::find($replacementSerialId);
                    if ($replacement) {
                        $replacement->status = SerialStatusEnum::EN_BODEGA->value;
                        $replacement->save();
                    }
                }
            } elseif ($status === WarrantyClaimStatusEnum::REPARADO->value) {
                $original = ItemSerial::find($claim->item_serial_id);
                if ($original) {
                    $original->status = SerialStatusEnum::EN_BODEGA->value;
                    $original->save();
                }
            }

            $claim->status = $status;
            $claim->replacement_serial_id = $replacementSerialId;
            $claim->save();

            return $claim->fresh(self::RELATIONS);
        });
    }
}
