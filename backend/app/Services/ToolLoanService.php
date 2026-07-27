<?php

namespace App\Services;

use App\Enums\SerialStatusEnum;
use App\Enums\ToolLoanStatusEnum;
use App\Models\ItemSerial;
use App\Models\Technician;
use App\Models\ToolLoan;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class ToolLoanService
{
    private const RELATIONS = ['item', 'serial', 'technician'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return ToolLoan::query()
            ->with(self::RELATIONS)
            ->when($filters['status'] ?? null, fn (Builder $q, $v) => $q->where('status', $v))
            ->when($filters['technician_id'] ?? null, fn (Builder $q, $v) => $q->where('technician_id', $v))
            ->when($filters['item_id'] ?? null, fn (Builder $q, $v) => $q->where('item_id', $v))
            ->when(filter_var($filters['overdue'] ?? false, FILTER_VALIDATE_BOOLEAN), fn (Builder $q) => $q
                ->where('status', ToolLoanStatusEnum::PRESTADO->value)
                ->whereDate('expected_return_at', '<', now()->toDateString()))
            ->latest('loaned_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): ToolLoan
    {
        return ToolLoan::with(self::RELATIONS)->findOrFail($id);
    }

    /**
     * Creates a tool loan. When a specific serial is loaned, the serial is flagged as
     * assigned to the technician's inventory holder for the duration of the loan.
     */
    public function create(array $data): ToolLoan
    {
        return DB::transaction(function () use ($data) {
            $loan = ToolLoan::create([
                'item_id' => $data['item_id'],
                'serial_id' => $data['serial_id'] ?? null,
                'technician_id' => $data['technician_id'],
                'loaned_at' => now(),
                'expected_return_at' => $data['expected_return_at'],
                'status' => ToolLoanStatusEnum::PRESTADO->value,
            ]);

            if (! empty($data['serial_id'])) {
                $technician = Technician::with('holder')->find($data['technician_id']);
                $serial = ItemSerial::lockForUpdate()->find($data['serial_id']);

                if ($serial) {
                    $serial->status = SerialStatusEnum::ASIGNADO->value;
                    $serial->current_holder_id = $technician?->holder?->id;
                    $serial->save();
                }
            }

            return $loan->fresh(self::RELATIONS);
        });
    }

    public function returnLoan(string $id): ToolLoan
    {
        return DB::transaction(function () use ($id) {
            /** @var ToolLoan $loan */
            $loan = ToolLoan::lockForUpdate()->findOrFail($id);

            $loan->returned_at = now();
            $loan->status = ToolLoanStatusEnum::DEVUELTO->value;
            $loan->save();

            if ($loan->serial_id) {
                $serial = ItemSerial::lockForUpdate()->find($loan->serial_id);

                if ($serial) {
                    $serial->status = SerialStatusEnum::EN_BODEGA->value;
                    $serial->current_holder_id = null;
                    $serial->save();
                }
            }

            return $loan->fresh(self::RELATIONS);
        });
    }
}
