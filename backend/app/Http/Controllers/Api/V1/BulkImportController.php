<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\BulkImportTypeEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\BulkImport\ConfirmBulkImportRequest;
use App\Http\Requests\BulkImport\ManualBulkImportRequest;
use App\Http\Requests\BulkImport\UploadBulkImportRequest;
use App\Http\Resources\BulkImportResource;
use App\Models\BulkImport;
use App\Services\BulkImportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class BulkImportController extends Controller
{
    public function __construct(private readonly BulkImportService $bulkImports)
    {
    }

    public function template(string $type): BinaryFileResponse
    {
        $this->assertValidType($type);

        return Excel::download($this->bulkImports->template($type), "plantilla-{$type}.xlsx");
    }

    public function index(Request $request): JsonResponse
    {
        $imports = $this->bulkImports->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['type']),
        );

        return BulkImportResource::collection($imports)->response();
    }

    public function preview(UploadBulkImportRequest $request, string $type): JsonResponse
    {
        $this->assertValidType($type);

        $result = $this->bulkImports->preview($type, $request->file('file'), Auth::guard('api')->user());

        return response()->json($result);
    }

    public function confirm(ConfirmBulkImportRequest $request, string $type): JsonResponse
    {
        $this->assertValidType($type);

        $bulkImport = $this->bulkImports->confirm($request->validated('bulk_import_id'), Auth::guard('api')->user());

        return (new BulkImportResource($bulkImport))->response();
    }

    public function manual(ManualBulkImportRequest $request, string $type): JsonResponse
    {
        $this->assertValidType($type);

        $result = $this->bulkImports->manualInsert($type, $request->validated('records'), Auth::guard('api')->user());

        return response()->json($result);
    }

    public function downloadErrors(string $bulkImport): mixed
    {
        $record = BulkImport::findOrFail($bulkImport);

        abort_if(! $record->error_file_path, 404, 'Esta carga no tiene errores registrados.');

        return \Illuminate\Support\Facades\Storage::disk('local')->download($record->error_file_path, "errores-{$record->id}.txt");
    }

    private function assertValidType(string $type): void
    {
        if (! in_array($type, BulkImportTypeEnum::values(), true)) {
            abort(422, 'Tipo de carga masiva inválido. Debe ser uno de: '.implode(', ', BulkImportTypeEnum::values()).'.');
        }
    }
}
