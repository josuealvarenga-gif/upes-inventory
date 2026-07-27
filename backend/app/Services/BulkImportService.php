<?php

namespace App\Services;

use App\Enums\BulkImportSourceEnum;
use App\Enums\BulkImportStatusEnum;
use App\Enums\BulkImportTypeEnum;
use App\Enums\NotificationTypeEnum;
use App\Exports\BulkImportTemplateExport;
use App\Imports\HeadingRowImport;
use App\Models\BulkImport;
use App\Models\User;
use App\Services\BulkImport\BulkImportRowValidator;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Maatwebsite\Excel\Facades\Excel;

class BulkImportService
{
    public function __construct(
        private readonly ItemService $items,
        private readonly ItemSerialService $serials,
        private readonly ItemLotService $lots,
        private readonly NotificationService $notifications,
    ) {
    }

    public function template(string $type): BulkImportTemplateExport
    {
        return new BulkImportTemplateExport($type);
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return BulkImport::query()
            ->with('user')
            ->when($filters['type'] ?? null, fn ($q, $v) => $q->where('type', $v))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Reads the uploaded file, validates every row, and stores the file so a
     * later /confirm call can re-read the exact same rows without re-uploading.
     * Nothing is persisted to items/serials/lots at this point.
     */
    public function preview(string $type, UploadedFile $file, User $user): array
    {
        $rows = $this->readRows($file);
        $validated = $this->validateRows($type, $rows);

        $path = $file->store('bulk-imports', 'local');

        $bulkImport = BulkImport::create([
            'user_id' => $user->id,
            'type' => $type,
            'source' => BulkImportSourceEnum::EXCEL->value,
            'original_filename' => $file->getClientOriginalName(),
            'file_path' => $path,
            'status' => BulkImportStatusEnum::PENDING->value,
            'total_rows' => count($rows),
            'success_rows' => 0,
            'error_rows' => $validated['invalid_count'],
        ]);

        return [
            'bulk_import_id' => $bulkImport->id,
            'total' => count($rows),
            'valid_count' => $validated['valid_count'],
            'invalid_count' => $validated['invalid_count'],
            'rows' => $validated['rows'],
        ];
    }

    /**
     * Re-reads the file stored during preview() and inserts every row that
     * still validates (DB state may have changed since the preview). Runs
     * synchronously for small files and via queue for large ones so the
     * request doesn't time out; either path ends by notifying the uploader.
     */
    public function confirm(string $bulkImportId, User $user): BulkImport
    {
        $bulkImport = BulkImport::findOrFail($bulkImportId);

        if ($bulkImport->user_id !== $user->id && ! $user->isAdmin()) {
            abort(403, 'No puedes confirmar una carga que no iniciaste.');
        }

        $bulkImport->update(['status' => BulkImportStatusEnum::PROCESSING->value]);

        if ($bulkImport->total_rows > 200) {
            \App\Jobs\ProcessBulkImportJob::dispatch($bulkImport->id);
        } else {
            $this->process($bulkImport->id);
            $bulkImport->refresh();
        }

        return $bulkImport;
    }

    /**
     * The actual insert work, run either inline (small files) or from the
     * queued job (large files). Idempotent-ish: only rows that still pass
     * validation at this moment are inserted.
     */
    public function process(string $bulkImportId): void
    {
        $bulkImport = BulkImport::findOrFail($bulkImportId);

        $rows = $bulkImport->file_path && Storage::disk('local')->exists($bulkImport->file_path)
            ? $this->readRows(null, $bulkImport->file_path)
            : [];

        $validated = $this->validateRows($bulkImport->type->value, $rows);

        $successCount = 0;
        $errorRows = [];

        foreach ($validated['rows'] as $row) {
            if (! empty($row['errors'])) {
                $errorRows[] = $row;

                continue;
            }

            try {
                $this->insertOne($bulkImport->type->value, $row['data'], $bulkImport->user);
                $successCount++;
            } catch (\Throwable $e) {
                $errorRows[] = ['row' => $row['row'], 'data' => $row['data'], 'errors' => [$e->getMessage()]];
            }
        }

        $errorFilePath = $this->writeErrorFile($bulkImport, $errorRows);

        $status = match (true) {
            $successCount === count($rows) && count($rows) > 0 => BulkImportStatusEnum::COMPLETED,
            $successCount > 0 => BulkImportStatusEnum::COMPLETED_WITH_ERRORS,
            default => count($errorRows) > 0 ? BulkImportStatusEnum::COMPLETED_WITH_ERRORS : BulkImportStatusEnum::COMPLETED,
        };

        $bulkImport->update([
            'status' => $status->value,
            'total_rows' => count($rows),
            'success_rows' => $successCount,
            'error_rows' => count($errorRows),
            'error_file_path' => $errorFilePath,
        ]);

        $typeLabel = BulkImportTypeEnum::from($bulkImport->type->value)->label();
        $this->notifications->notify(
            $bulkImport->user_id,
            NotificationTypeEnum::BULK_IMPORT_COMPLETED->value,
            "Tu carga masiva de {$typeLabel} terminó: {$successCount} exitosos, ".count($errorRows).' con error.',
            'bulk_import',
            $bulkImport->id,
        );
    }

    /**
     * Validates a batch of manually-typed rows (frontend selects already give
     * ids, so this path is lighter than the Excel one) and inserts the valid
     * ones immediately — small volume by design, no queue needed.
     */
    public function manualInsert(string $type, array $records, User $user): array
    {
        $successCount = 0;
        $rows = [];

        foreach ($records as $index => $record) {
            $result = $this->validateManualRecord($type, $record);
            $rows[] = ['row' => $index + 1, 'data' => $result['data'], 'errors' => $result['errors']];
        }

        foreach ($rows as &$row) {
            if (! empty($row['errors'])) {
                continue;
            }

            try {
                $this->insertOne($type, $row['data'], $user);
                $successCount++;
            } catch (\Throwable $e) {
                $row['errors'][] = $e->getMessage();
            }
        }
        unset($row);

        $errorRows = array_values(array_filter($rows, fn ($r) => ! empty($r['errors'])));

        $bulkImport = BulkImport::create([
            'user_id' => $user->id,
            'type' => $type,
            'source' => BulkImportSourceEnum::MANUAL->value,
            'status' => (count($errorRows) > 0 && $successCount > 0)
                ? BulkImportStatusEnum::COMPLETED_WITH_ERRORS->value
                : (count($errorRows) > 0 ? BulkImportStatusEnum::COMPLETED_WITH_ERRORS->value : BulkImportStatusEnum::COMPLETED->value),
            'total_rows' => count($records),
            'success_rows' => $successCount,
            'error_rows' => count($errorRows),
        ]);

        return [
            'bulk_import_id' => $bulkImport->id,
            'total' => count($records),
            'success_count' => $successCount,
            'error_count' => count($errorRows),
            'rows' => $rows,
        ];
    }

    private function validateManualRecord(string $type, array $record): array
    {
        // Manual rows arrive with ids already picked from selects, so we only
        // need the same required/uniqueness checks StoreXRequest would apply —
        // no name-to-id resolution like the Excel path.
        $errors = [];

        return match ($type) {
            'items' => (function () use ($record, &$errors) {
                if (empty($record['sku'])) {
                    $errors[] = 'SKU es obligatorio.';
                } elseif (\App\Models\Item::query()->where('sku', $record['sku'])->exists()) {
                    $errors[] = "Ya existe un artículo con el SKU \"{$record['sku']}\".";
                }
                if (empty($record['name'])) {
                    $errors[] = 'Nombre es obligatorio.';
                }
                if (empty($record['category_id'])) {
                    $errors[] = 'Categoría es obligatoria.';
                }
                if (empty($record['location_id'])) {
                    $errors[] = 'Ubicación es obligatoria.';
                }
                if (empty($record['type'])) {
                    $errors[] = 'Tipo es obligatorio.';
                }

                return ['data' => $record, 'errors' => $errors];
            })(),
            'item_serials' => (function () use ($record, &$errors) {
                if (empty($record['item_id'])) {
                    $errors[] = 'Artículo es obligatorio.';
                }
                if (empty($record['serial_number'])) {
                    $errors[] = 'Número de serie es obligatorio.';
                } elseif (\App\Models\ItemSerial::query()->where('serial_number', $record['serial_number'])->exists()) {
                    $errors[] = "Ya existe un número de serie \"{$record['serial_number']}\".";
                }

                return ['data' => $record, 'errors' => $errors];
            })(),
            'item_lots' => (function () use ($record, &$errors) {
                if (empty($record['item_id'])) {
                    $errors[] = 'Artículo es obligatorio.';
                }
                if (empty($record['lot_code'])) {
                    $errors[] = 'Código de lote es obligatorio.';
                }

                return ['data' => $record, 'errors' => $errors];
            })(),
            default => ['data' => $record, 'errors' => ['Tipo desconocido.']],
        };
    }

    private function insertOne(string $type, array $data, User $user): void
    {
        match ($type) {
            'items' => $this->items->create($data, $user),
            'item_serials' => $this->serials->create($data),
            'item_lots' => $this->lots->create($data),
            default => throw new \InvalidArgumentException("Tipo desconocido: {$type}"),
        };
    }

    /**
     * @return array<int, array{sheet?: string}>|array<int, array<string, mixed>>
     */
    private function readRows(?UploadedFile $file, ?string $storedPath = null): array
    {
        $target = $file ?? Storage::disk('local')->path($storedPath);

        $sheets = Excel::toArray(new HeadingRowImport(), $target);

        return $sheets[0] ?? [];
    }

    private function validateRows(string $type, array $rows): array
    {
        $validator = new BulkImportRowValidator();
        $result = [];
        $validCount = 0;
        $invalidCount = 0;

        foreach ($rows as $index => $row) {
            // Skip fully blank trailing rows Excel sometimes includes.
            if (empty(array_filter($row, fn ($v) => trim((string) $v) !== ''))) {
                continue;
            }

            $rowResult = $validator->validate($type, $row);
            $rowNumber = $index + 2; // +1 for 0-index, +1 for the heading row

            if (empty($rowResult['errors'])) {
                $validCount++;
            } else {
                $invalidCount++;
            }

            $result[] = ['row' => $rowNumber, 'data' => $rowResult['data'], 'errors' => $rowResult['errors']];
        }

        return ['rows' => $result, 'valid_count' => $validCount, 'invalid_count' => $invalidCount];
    }

    private function writeErrorFile(BulkImport $bulkImport, array $errorRows): ?string
    {
        if (empty($errorRows)) {
            return null;
        }

        $lines = array_map(
            fn (array $row) => "Fila {$row['row']}: ".implode(' | ', $row['errors']),
            $errorRows,
        );

        $path = "bulk-imports/errors/{$bulkImport->id}.txt";
        Storage::disk('local')->put($path, implode("\n", $lines));

        return $path;
    }
}
