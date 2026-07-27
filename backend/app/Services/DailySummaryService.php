<?php

namespace App\Services;

use App\Models\StockMovement;
use App\Models\TechnicianVisit;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as PdfObject;
use Illuminate\Support\Carbon;

class DailySummaryService
{
    public function buildPdf(string $date): PdfObject
    {
        $data = $this->buildData($date);

        return Pdf::loadView('reports.daily-summary', $data)->setPaper('letter');
    }

    private function buildData(string $date): array
    {
        $start = "{$date} 00:00:00";
        $end = "{$date} 23:59:59";

        return [
            'date' => $date,
            'dateLabel' => Carbon::parse($date)->translatedFormat('d \d\e F \d\e Y'),
            'generatedAt' => now()->format('d/m/Y H:i'),
            'entries' => $this->entries($start, $end),
            'exits' => $this->exits($start, $end),
            'returns' => $this->returns($start, $end),
            'completedVisits' => $this->completedVisits($start, $end),
            'pendingVisits' => $this->pendingVisits($start, $end),
        ];
    }

    private function entries(string $start, string $end): array
    {
        return StockMovement::query()
            ->where('type', 'in')
            ->whereNotNull('supplier_id')
            ->where('subtype', '!=', 'devolucion')
            ->whereBetween('created_at', [$start, $end])
            ->with(['item', 'supplier'])
            ->get()
            ->map(fn (StockMovement $movement) => [
                'product' => $movement->item?->name ?? 'Producto desconocido',
                'supplier' => $movement->supplier?->name ?? 'Proveedor desconocido',
                'quantity' => $movement->quantity,
                'unitPrice' => $movement->item?->unit_price,
            ])
            ->all();
    }

    private function exits(string $start, string $end): array
    {
        return StockMovement::query()
            ->where('type', 'out')
            ->whereBetween('created_at', [$start, $end])
            ->with(['item', 'crew', 'technician', 'project', 'client'])
            ->get()
            ->map(fn (StockMovement $movement) => [
                'product' => $movement->item?->name ?? 'Producto desconocido',
                'responsible' => $movement->crew?->name ?? $movement->technician?->name ?? 'Sin asignar',
                'quantity' => $movement->quantity,
                'destination' => $movement->project?->name ?? $movement->client?->name ?? '—',
            ])
            ->all();
    }

    private function returns(string $start, string $end): array
    {
        return StockMovement::query()
            ->where('type', 'in')
            ->where('subtype', 'devolucion')
            ->whereBetween('created_at', [$start, $end])
            ->with(['item', 'technician', 'crew', 'holder'])
            ->get()
            ->map(fn (StockMovement $movement) => [
                'product' => $movement->item?->name ?? 'Producto desconocido',
                'origin' => $movement->technician?->name
                    ?? $movement->crew?->name
                    ?? $movement->holder?->displayName()
                    ?? 'Origen desconocido',
                'quantity' => $movement->quantity,
            ])
            ->all();
    }

    private function completedVisits(string $start, string $end): array
    {
        return TechnicianVisit::query()
            ->where('status', 'completada')
            ->whereBetween('scheduled_at', [$start, $end])
            ->with(['technician', 'client'])
            ->get()
            ->map(fn (TechnicianVisit $visit) => [
                'technician' => $visit->technician?->name ?? 'Sin asignar',
                'client' => $visit->client?->name ?? 'Sin cliente',
                'address' => $visit->address ?? '—',
                'time' => $visit->scheduled_at?->format('H:i'),
            ])
            ->all();
    }

    private function pendingVisits(string $start, string $end): array
    {
        return TechnicianVisit::query()
            ->whereIn('status', ['programada', 'pendiente'])
            ->whereBetween('scheduled_at', [$start, $end])
            ->with(['technician', 'client'])
            ->get()
            ->map(fn (TechnicianVisit $visit) => [
                'technician' => $visit->technician?->name ?? 'Sin asignar',
                'client' => $visit->client?->name ?? 'Sin cliente',
                'address' => $visit->address ?? '—',
                'reason' => $visit->visit_type?->label() ?? '—',
                'status' => $visit->status?->label() ?? '—',
            ])
            ->all();
    }
}
