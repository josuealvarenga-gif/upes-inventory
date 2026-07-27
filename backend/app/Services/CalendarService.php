<?php

namespace App\Services;

use App\Models\StockMovement;
use App\Models\TechnicianVisit;
use App\Models\Transfer;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class CalendarService
{
    public const TYPES = ['entrada_proveedor', 'salida_inventario', 'transferencia', 'visita_tecnico', 'devolucion'];

    /**
     * Aggregates events from stock_movements, transfers, and technician_visits into one
     * unified shape the calendar frontend can render without knowing about the underlying
     * tables. created_at is treated as the movement's real timestamp for entries/exits —
     * this system has no separate manually-entered "movement date" field, so the moment a
     * movement is registered is, by construction, the moment it happened.
     *
     * @param  string[]  $types
     */
    public function events(string $dateFrom, string $dateTo, array $types = []): Collection
    {
        $types = empty($types) ? self::TYPES : array_values(array_intersect($types, self::TYPES));

        $events = collect();

        if (in_array('entrada_proveedor', $types, true)) {
            $events = $events->merge($this->supplierEntries($dateFrom, $dateTo));
        }

        if (in_array('salida_inventario', $types, true)) {
            $events = $events->merge($this->exits($dateFrom, $dateTo));
        }

        if (in_array('devolucion', $types, true)) {
            $events = $events->merge($this->returns($dateFrom, $dateTo));
        }

        if (in_array('transferencia', $types, true)) {
            $events = $events->merge($this->transfers($dateFrom, $dateTo));
        }

        if (in_array('visita_tecnico', $types, true)) {
            $events = $events->merge($this->technicianVisits($dateFrom, $dateTo));
        }

        return $events->sortBy('date')->values();
    }

    private function supplierEntries(string $dateFrom, string $dateTo): Collection
    {
        return StockMovement::query()
            ->with(['item', 'supplier'])
            ->where('type', 'in')
            ->where('subtype', '!=', 'devolucion')
            ->whereNotNull('supplier_id')
            ->whereBetween('created_at', [$dateFrom.' 00:00:00', $dateTo.' 23:59:59'])
            ->get()
            ->map(function (StockMovement $movement) {
                $supplierName = $movement->supplier?->name ?? 'Proveedor sin nombre';
                $itemName = $movement->item?->name ?? 'Artículo';

                return [
                    'id' => 'entrada_proveedor:'.$movement->id,
                    'type' => 'entrada_proveedor',
                    'date' => $movement->created_at->toIso8601String(),
                    'title' => "Entrada — {$itemName} ({$supplierName})",
                    'color' => 'green',
                    'reference' => ['module' => 'stock_movement', 'id' => $movement->id],
                    'detail' => [
                        'item' => $itemName,
                        'quantity' => $movement->quantity,
                        'supplier' => $supplierName,
                        'unit_price' => $movement->item?->unit_price,
                        'subtype_label' => $movement->subtype?->label(),
                        'invoice_number' => $movement->invoice_number,
                        'note' => $movement->note,
                    ],
                ];
            });
    }

    private function exits(string $dateFrom, string $dateTo): Collection
    {
        return StockMovement::query()
            ->with(['item', 'crew', 'technician', 'project', 'client'])
            ->where('type', 'out')
            ->whereBetween('created_at', [$dateFrom.' 00:00:00', $dateTo.' 23:59:59'])
            ->get()
            ->map(function (StockMovement $movement) {
                $itemName = $movement->item?->name ?? 'Artículo';
                $responsible = $movement->crew?->name ?? $movement->technician?->name ?? 'Sin asignar';

                return [
                    'id' => 'salida_inventario:'.$movement->id,
                    'type' => 'salida_inventario',
                    'date' => $movement->created_at->toIso8601String(),
                    'title' => "Salida — {$movement->quantity} {$itemName} ({$responsible})",
                    'color' => 'orange',
                    'reference' => ['module' => 'stock_movement', 'id' => $movement->id],
                    'detail' => [
                        'item' => $itemName,
                        'quantity' => $movement->quantity,
                        'crew' => $movement->crew?->name,
                        'technician' => $movement->technician?->name,
                        'project' => $movement->project?->name,
                        'client' => $movement->client?->name,
                        'subtype_label' => $movement->subtype?->label(),
                        'note' => $movement->note,
                    ],
                ];
            });
    }

    private function returns(string $dateFrom, string $dateTo): Collection
    {
        return StockMovement::query()
            ->with(['item', 'holder', 'technician', 'crew'])
            ->where('type', 'in')
            ->where('subtype', 'devolucion')
            ->whereBetween('created_at', [$dateFrom.' 00:00:00', $dateTo.' 23:59:59'])
            ->get()
            ->map(function (StockMovement $movement) {
                $itemName = $movement->item?->name ?? 'Artículo';
                $source = $movement->technician?->name ?? $movement->crew?->name ?? $movement->holder?->displayName() ?? 'Origen desconocido';

                return [
                    'id' => 'devolucion:'.$movement->id,
                    'type' => 'devolucion',
                    'date' => $movement->created_at->toIso8601String(),
                    'title' => "Devolución — {$movement->quantity} {$itemName} (de {$source})",
                    'color' => 'gray',
                    'reference' => ['module' => 'stock_movement', 'id' => $movement->id],
                    'detail' => [
                        'item' => $itemName,
                        'quantity' => $movement->quantity,
                        'source' => $source,
                        'note' => $movement->note,
                    ],
                ];
            });
    }

    private function transfers(string $dateFrom, string $dateTo): Collection
    {
        return Transfer::query()
            ->with(['item', 'fromHolder', 'toHolder'])
            ->whereBetween('transferred_at', [$dateFrom.' 00:00:00', $dateTo.' 23:59:59'])
            ->get()
            ->map(function (Transfer $transfer) {
                $itemName = $transfer->item?->name ?? 'Artículo';
                $from = $transfer->fromHolder?->displayName() ?? '—';
                $to = $transfer->toHolder?->displayName() ?? '—';

                return [
                    'id' => 'transferencia:'.$transfer->id,
                    'type' => 'transferencia',
                    'date' => Carbon::parse($transfer->transferred_at)->toIso8601String(),
                    'title' => "Transferencia — {$itemName} ({$from} → {$to})",
                    'color' => 'blue',
                    'reference' => ['module' => 'transfer', 'id' => $transfer->id],
                    'detail' => [
                        'item' => $itemName,
                        'quantity' => $transfer->quantity,
                        'from_holder' => $from,
                        'to_holder' => $to,
                        'status_label' => $transfer->status?->label(),
                    ],
                ];
            });
    }

    private function technicianVisits(string $dateFrom, string $dateTo): Collection
    {
        return TechnicianVisit::query()
            ->with(['technician', 'client', 'workOrder'])
            ->whereBetween('scheduled_at', [$dateFrom.' 00:00:00', $dateTo.' 23:59:59'])
            ->get()
            ->map(function (TechnicianVisit $visit) {
                $technicianName = $visit->technician?->name ?? 'Sin asignar';
                $clientName = $visit->client?->name ?? 'Sin cliente';

                return [
                    'id' => 'visita_tecnico:'.$visit->id,
                    'type' => 'visita_tecnico',
                    'date' => Carbon::parse($visit->scheduled_at)->toIso8601String(),
                    'title' => "Visita — {$technicianName} a {$clientName} ({$visit->status?->label()})",
                    'color' => 'purple',
                    'reference' => ['module' => 'technician_visit', 'id' => $visit->id],
                    'detail' => [
                        'technician' => $technicianName,
                        'client' => $clientName,
                        'address' => $visit->address,
                        'status' => $visit->status?->value,
                        'status_label' => $visit->status?->label(),
                        'visit_type_label' => $visit->visit_type?->label(),
                        'notes' => $visit->notes,
                        'work_order_number' => $visit->workOrder?->number,
                    ],
                ];
            });
    }
}
