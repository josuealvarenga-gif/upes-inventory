<?php

namespace App\Exports;

use Maatwebsite\Excel\Concerns\FromArray;
use Maatwebsite\Excel\Concerns\WithHeadings;

class ReportExport implements FromArray, WithHeadings
{
    /**
     * @param  array<int, array{key: string, label: string}>  $columns
     * @param  array<int, array<string, mixed>>  $rows
     */
    public function __construct(private readonly array $columns, private readonly array $rows)
    {
    }

    public function headings(): array
    {
        return array_map(fn (array $column) => $column['label'], $this->columns);
    }

    public function array(): array
    {
        return array_map(
            fn (array $row) => array_map(fn (array $column) => $row[$column['key']] ?? null, $this->columns),
            $this->rows,
        );
    }
}
