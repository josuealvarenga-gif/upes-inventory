<?php

namespace App\Services;

use App\Enums\AlertTypeEnum;
use App\Enums\ProductTypeEnum;
use App\Enums\SerialStatusEnum;
use App\Models\Alert;
use App\Models\Item;
use App\Models\ItemSerial;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

class AlertService
{
    private const RELATIONS = ['item', 'serial', 'project'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return Alert::query()
            ->with(self::RELATIONS)
            ->when($filters['type'] ?? null, fn (Builder $q, $v) => $q->where('type', $v))
            ->when(array_key_exists('is_read', $filters) && $filters['is_read'] !== null, fn (Builder $q) => $q->where(
                'is_read',
                filter_var($filters['is_read'], FILTER_VALIDATE_BOOLEAN)
            ))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function markAsRead(string $id): Alert
    {
        $alert = Alert::findOrFail($id);
        $alert->update(['is_read' => true]);

        return $alert->fresh(self::RELATIONS);
    }

    public function unreadCount(): int
    {
        return Alert::query()->where('is_read', false)->count();
    }

    /**
     * Genera alertas de stock bajo para items activos por debajo de su mínimo
     * (o de su punto de reorden, si está definido).
     */
    public function generateStockAlerts(): int
    {
        $created = 0;

        Item::query()
            ->where('is_active', true)
            ->whereNotNull('min_stock')
            ->each(function (Item $item) use (&$created) {
                $threshold = $item->reorder_point ?? $item->min_stock;

                if ($threshold === null || $item->quantity > $threshold) {
                    return;
                }

                $alreadyAlerted = Alert::query()
                    ->where('type', AlertTypeEnum::STOCK_BAJO->value)
                    ->where('item_id', $item->id)
                    ->where('is_read', false)
                    ->exists();

                if ($alreadyAlerted) {
                    return;
                }

                Alert::create([
                    'type' => AlertTypeEnum::STOCK_BAJO->value,
                    'message' => sprintf(
                        'El artículo %s - %s está por debajo del stock mínimo (%d/%d)',
                        $item->sku,
                        $item->name,
                        $item->quantity,
                        $item->min_stock,
                    ),
                    'item_id' => $item->id,
                ]);

                $created++;
            });

        return $created;
    }

    /**
     * Genera alertas de garantía por vencer para series cuya garantía expira
     * dentro de los próximos 30 días y que no estén dadas de baja.
     */
    public function generateWarrantyAlerts(): int
    {
        $created = 0;
        $today = Carbon::today();
        $limit = Carbon::today()->addDays(30);

        ItemSerial::query()
            ->with('item')
            ->whereNotNull('warranty_expires_at')
            ->whereBetween('warranty_expires_at', [$today, $limit])
            ->where('status', '!=', SerialStatusEnum::BAJA->value)
            ->each(function (ItemSerial $serial) use (&$created) {
                $alreadyAlerted = Alert::query()
                    ->where('type', AlertTypeEnum::GARANTIA_POR_VENCER->value)
                    ->where('serial_id', $serial->id)
                    ->where('is_read', false)
                    ->exists();

                if ($alreadyAlerted) {
                    return;
                }

                $itemName = $serial->item?->name ?? 'artículo desconocido';

                Alert::create([
                    'type' => AlertTypeEnum::GARANTIA_POR_VENCER->value,
                    'message' => sprintf(
                        'La garantía del serial %s (%s) vence el %s',
                        $serial->serial_number,
                        $itemName,
                        $serial->warranty_expires_at?->toDateString(),
                    ),
                    'item_id' => $serial->item_id,
                    'serial_id' => $serial->id,
                ]);

                $created++;
            });

        return $created;
    }

    /**
     * Marca como vencidos los préstamos de herramientas cuya fecha de retorno
     * esperada ya pasó, y genera una alerta por cada uno.
     *
     * NOTA: depende de App\Models\ToolLoan. Si el modelo no existe todavía
     * (proceso en paralelo aún no lo ha creado), esta comprobación se omite
     * silenciosamente y runAllChecks() lo reporta en el resumen.
     */
    public function generateToolLoanAlerts(): int
    {
        if (! class_exists(\App\Models\ToolLoan::class)) {
            return 0;
        }

        $created = 0;
        $today = Carbon::today();

        /** @var class-string<\Illuminate\Database\Eloquent\Model> $toolLoanClass */
        $toolLoanClass = \App\Models\ToolLoan::class;

        $toolLoanClass::query()
            ->with(['technician', 'item'])
            ->where('status', 'prestado')
            ->whereDate('expected_return_at', '<', $today)
            ->each(function ($loan) use (&$created, $today) {
                $technicianName = $loan->technician?->name ?? 'técnico desconocido';
                $toolName = $loan->item?->name ?? 'herramienta desconocida';

                $message = sprintf(
                    'El préstamo de la herramienta %s al técnico %s está vencido (retorno esperado: %s)',
                    $toolName,
                    $technicianName,
                    $loan->expected_return_at?->toDateString(),
                );

                $alreadyAlerted = Alert::query()
                    ->where('type', AlertTypeEnum::PRESTAMO_VENCIDO->value)
                    ->where('message', $message)
                    ->whereDate('created_at', $today)
                    ->exists();

                $loan->update(['status' => 'vencido']);

                if ($alreadyAlerted) {
                    return;
                }

                Alert::create([
                    'type' => AlertTypeEnum::PRESTAMO_VENCIDO->value,
                    'message' => $message,
                    'item_id' => $loan->item_id,
                ]);

                $created++;
            });

        return $created;
    }

    /**
     * Genera alertas para items activos (equipo/material) que no han tenido
     * ningún movimiento de stock en los últimos 90 días.
     */
    public function generateNoMovementAlerts(): int
    {
        $created = 0;
        $cutoff = Carbon::now()->subDays(90);

        Item::query()
            ->where('is_active', true)
            ->whereIn('type', [ProductTypeEnum::EQUIPO->value, ProductTypeEnum::MATERIAL->value])
            ->whereDoesntHave('stockMovements', function (Builder $q) use ($cutoff) {
                $q->where('created_at', '>=', $cutoff);
            })
            ->each(function (Item $item) use (&$created) {
                $alreadyAlerted = Alert::query()
                    ->where('type', AlertTypeEnum::SIN_MOVIMIENTO->value)
                    ->where('item_id', $item->id)
                    ->where('is_read', false)
                    ->exists();

                if ($alreadyAlerted) {
                    return;
                }

                Alert::create([
                    'type' => AlertTypeEnum::SIN_MOVIMIENTO->value,
                    'message' => sprintf(
                        'El artículo %s - %s no registra movimientos de stock en los últimos 90 días',
                        $item->sku,
                        $item->name,
                    ),
                    'item_id' => $item->id,
                ]);

                $created++;
            });

        return $created;
    }

    /**
     * Genera alertas de diferencia de conteo físico para filas de
     * PhysicalCountItem cuya cantidad contada difiere de la esperada.
     *
     * NOTA: depende de App\Models\PhysicalCountItem. Si el modelo no existe
     * todavía, esta comprobación se omite silenciosamente.
     */
    public function generateCountDifferenceAlerts(): int
    {
        if (! class_exists(\App\Models\PhysicalCountItem::class)) {
            return 0;
        }

        $created = 0;

        /** @var class-string<\Illuminate\Database\Eloquent\Model> $countItemClass */
        $countItemClass = \App\Models\PhysicalCountItem::class;

        $countItemClass::query()
            ->with('item')
            ->whereNotNull('counted_quantity')
            ->whereColumn('counted_quantity', '!=', 'expected_quantity')
            ->each(function ($countItem) use (&$created) {
                if (! $countItem->item_id) {
                    return;
                }

                $alreadyAlerted = Alert::query()
                    ->where('type', AlertTypeEnum::DIFERENCIA_CONTEO->value)
                    ->where('item_id', $countItem->item_id)
                    ->where('is_read', false)
                    ->exists();

                if ($alreadyAlerted) {
                    return;
                }

                $itemName = $countItem->item?->name ?? 'artículo desconocido';
                $difference = $countItem->difference();

                Alert::create([
                    'type' => AlertTypeEnum::DIFERENCIA_CONTEO->value,
                    'message' => sprintf(
                        'Diferencia de conteo físico en %s: esperado %s, contado %s (diferencia: %s%s)',
                        $itemName,
                        $countItem->expected_quantity,
                        $countItem->counted_quantity,
                        $difference > 0 ? '+' : '',
                        $difference,
                    ),
                    'item_id' => $countItem->item_id,
                ]);

                $created++;
            });

        return $created;
    }

    /**
     * Ejecuta todas las verificaciones de generación de alertas. Cada una está
     * envuelta en su propio try/catch para que la falla de una (por ejemplo,
     * por una dependencia todavía no desplegada) no impida que corran las demás.
     *
     * @return array<string, int|string>
     */
    public function runAllChecks(): array
    {
        $summary = [];

        $checks = [
            'stock_bajo' => 'generateStockAlerts',
            'garantia_por_vencer' => 'generateWarrantyAlerts',
            'prestamo_vencido' => 'generateToolLoanAlerts',
            'sin_movimiento' => 'generateNoMovementAlerts',
            'diferencia_conteo' => 'generateCountDifferenceAlerts',
        ];

        foreach ($checks as $key => $method) {
            try {
                $summary[$key] = $this->{$method}();
            } catch (\Throwable $e) {
                Log::warning("AlertService::{$method} falló: {$e->getMessage()}");
                $summary[$key] = 'error: '.$e->getMessage();
            }
        }

        return $summary;
    }
}
