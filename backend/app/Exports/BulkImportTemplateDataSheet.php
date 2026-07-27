<?php

namespace App\Exports;

use App\Services\BulkImport\BulkImportSchema;
use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;

class BulkImportTemplateDataSheet implements FromArray, WithHeadings, WithTitle
{
    public function __construct(private readonly string $type)
    {
    }

    public function headings(): array
    {
        return array_column(BulkImportSchema::columns($this->type), 'label');
    }

    public function array(): array
    {
        $labels = $this->headings();

        return array_map(
            fn (array $example) => array_map(fn (string $label) => $example[$label] ?? '', $labels),
            BulkImportSchema::exampleRows($this->type),
        );
    }

    public function title(): string
    {
        return 'Datos';
    }
}
