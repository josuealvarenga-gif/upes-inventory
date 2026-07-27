<?php

namespace App\Services;

use App\Enums\WorkOrderStatusEnum;
use App\Exceptions\ConflictException;
use App\Models\User;
use App\Models\WorkOrder;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class WorkOrderService
{
    private const RELATIONS = ['client'];

    public function __construct(private readonly StockMovementService $stockMovements)
    {
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return WorkOrder::query()
            ->with(self::RELATIONS)
            ->when($filters['client_id'] ?? null, fn (Builder $q, $v) => $q->where('client_id', $v))
            ->when($filters['status'] ?? null, fn (Builder $q, $v) => $q->where('status', $v))
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('number', 'ilike', "%{$search}%"))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): WorkOrder
    {
        return WorkOrder::with(self::RELATIONS)->findOrFail($id);
    }

    public function create(array $data): WorkOrder
    {
        $workOrder = WorkOrder::create($data);

        return $this->find($workOrder->id);
    }

    public function update(string $id, array $data): WorkOrder
    {
        $workOrder = WorkOrder::findOrFail($id);
        $workOrder->update($data);

        return $this->find($workOrder->id);
    }

    public function delete(string $id): void
    {
        $workOrder = WorkOrder::findOrFail($id);
        $workOrder->delete();
    }

    /**
     * Close a work order and, optionally, discount the materials used from
     * the inventory holder (technician/vehicle) that consumed them.
     */
    public function close(string $id, array $materialsUsed, User $user): WorkOrder
    {
        return DB::transaction(function () use ($id, $materialsUsed, $user) {
            /** @var WorkOrder $workOrder */
            $workOrder = WorkOrder::findOrFail($id);

            if ($workOrder->status === WorkOrderStatusEnum::COMPLETADA) {
                throw new ConflictException('La orden de trabajo ya se encuentra completada.');
            }

            foreach ($materialsUsed as $material) {
                $this->stockMovements->register(
                    $material['item_id'],
                    'out',
                    (int) $material['quantity'],
                    "Consumo orden de trabajo {$workOrder->number}",
                    $user,
                    [
                        'subtype' => 'instalacion',
                        'work_order_id' => $workOrder->id,
                        'client_id' => $workOrder->client_id,
                        'holder_id' => $material['holder_id'],
                        'lot_id' => $material['lot_id'] ?? null,
                        'serial_id' => $material['serial_id'] ?? null,
                    ],
                );
            }

            $workOrder->status = WorkOrderStatusEnum::COMPLETADA;
            $workOrder->save();

            return $this->find($workOrder->id);
        });
    }
}
