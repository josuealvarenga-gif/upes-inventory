<?php

namespace App\Exports;

use App\Models\AuditLog;
use App\Services\AuditLogService;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class AuditLogExport implements FromQuery, WithHeadings, WithMapping
{
    public function __construct(
        private readonly AuditLogService $audit,
        private readonly array $filters,
    ) {
    }

    public function query(): Builder
    {
        return $this->audit->filteredQuery($this->filters);
    }

    public function headings(): array
    {
        return ['Fecha', 'Usuario', 'Acción', 'Módulo', 'ID de registro', 'Campos modificados', 'IP'];
    }

    public function map($row): array
    {
        /** @var AuditLog $row */
        $alias = array_search($row->auditable_type, AuditLogService::MODEL_ALIASES, true);
        $fields = $row->action === 'deleted' ? array_keys($row->old_values ?? []) : array_keys($row->new_values ?? []);

        return [
            $row->created_at?->toDateTimeString(),
            $row->user?->name,
            $row->action,
            $alias !== false ? $alias : class_basename($row->auditable_type),
            $row->auditable_id,
            implode(', ', $fields),
            $row->ip_address,
        ];
    }
}
