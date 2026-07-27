<?php

namespace App\Exports;

use App\Services\BulkImport\BulkImportSchema;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;

class BulkImportTemplateHelpSheet implements FromArray, WithHeadings, WithTitle
{
    public function __construct(private readonly string $type)
    {
    }

    public function headings(): array
    {
        return ['Campo', 'Obligatorio', 'Descripción / formato esperado'];
    }

    public function array(): array
    {
        return array_map(
            fn (array $column) => [$column['label'], $column['required'] ? 'Sí' : 'No', $column['hint']],
            BulkImportSchema::columns($this->type),
        );
    }

    public function title(): string
    {
        return 'Ayuda';
    }
}
