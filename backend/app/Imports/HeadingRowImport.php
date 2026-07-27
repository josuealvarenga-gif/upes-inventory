<?php

namespace App\Imports;

use Maatwebsite\Excel\Concerns\WithHeadingRow;

/**
 * Bare import used only to read an uploaded sheet as heading-keyed associative
 * rows via Excel::toArray() — bulk-import validation happens by hand afterwards
 * (see BulkImportService), not through Maatwebsite's ToModel/WithValidation
 * concerns, so the same rows can be previewed before anything is persisted.
 */
class HeadingRowImport implements WithHeadingRow
{
}
