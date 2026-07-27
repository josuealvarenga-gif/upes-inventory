<?php

namespace App\Exports;

use App\Services\DatabaseOverviewService;
use Illuminate\Database\Eloquent\Builder;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class DatabaseOverviewExport implements FromQuery, WithHeadings, WithMapping
{
    public function __construct(
        private readonly DatabaseOverviewService $overview,
        private readonly string $table,
        private readonly array $filters,
        private readonly ?string $sortBy,
        private readonly string $sortDir,
    ) {
    }

    public function query(): Builder
    {
        return $this->overview->applySort(
            $this->overview->queryFor($this->table, $this->filters),
            $this->table,
            $this->sortBy,
            $this->sortDir,
        );
    }

    public function headings(): array
    {
        return match ($this->table) {
            'users' => ['Nombre', 'Email', 'Rol', 'Activo', 'Creado'],
            'categories' => ['Nombre', 'Descripción', 'Artículos', 'Creado'],
            'locations' => ['Nombre', 'Descripción', 'Creado'],
            'suppliers' => ['Nombre', 'Contacto', 'Email', 'Teléfono', 'Dirección', 'Creado'],
            'items' => ['SKU', 'Nombre', 'Categoría', 'Ubicación', 'Proveedor', 'Cantidad', 'Stock mínimo', 'Precio unitario', 'Valor total', 'Creado'],
            'stock_movements' => ['Tipo', 'Artículo', 'Usuario', 'Cantidad', 'Stock anterior', 'Stock nuevo', 'Nota', 'Fecha'],
        };
    }

    /**
     * @param  \App\Models\User|\App\Models\Category|\App\Models\Location|\App\Models\Supplier|\App\Models\Item|\App\Models\StockMovement  $row
     */
    public function map($row): array
    {
        return match ($this->table) {
            'users' => [
                $row->name,
                $row->email,
                $row->role?->label(),
                $row->is_active ? 'Sí' : 'No',
                $row->created_at?->toDateTimeString(),
            ],
            'categories' => [
                $row->name,
                $row->description,
                $row->items_count,
                $row->created_at?->toDateTimeString(),
            ],
            'locations' => [
                $row->name,
                $row->description,
                $row->created_at?->toDateTimeString(),
            ],
            'suppliers' => [
                $row->name,
                $row->contact_name,
                $row->email,
                $row->phone,
                $row->address,
                $row->created_at?->toDateTimeString(),
            ],
            'items' => [
                $row->sku,
                $row->name,
                $row->category?->name,
                $row->location?->name,
                $row->supplier?->name,
                $row->quantity,
                $row->min_stock,
                $row->unit_price,
                $row->quantity * $row->unit_price,
                $row->created_at?->toDateTimeString(),
            ],
            'stock_movements' => [
                $row->type?->label(),
                $row->item?->name,
                $row->user?->name,
                $row->quantity,
                $row->previous_quantity,
                $row->new_quantity,
                $row->note,
                $row->created_at?->toDateTimeString(),
            ],
        };
    }
}
