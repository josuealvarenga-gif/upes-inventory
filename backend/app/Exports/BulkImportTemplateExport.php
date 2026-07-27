<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\WithMultipleSheets;

class BulkImportTemplateExport implements WithMultipleSheets
{
    public function __construct(private readonly string $type)
    {
    }

    public function sheets(): array
    {
        return [
            new BulkImportTemplateDataSheet($this->type),
            new BulkImportTemplateHelpSheet($this->type),
        ];
    }
}
