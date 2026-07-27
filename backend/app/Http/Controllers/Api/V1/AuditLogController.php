<?php

namespace App\Http\Controllers\Api\V1;

use App\Exports\AuditLogExport;
use App\Http\Controllers\Controller;
use App\Http\Resources\AuditLogDetailResource;
use App\Http\Resources\AuditLogResource;
use App\Services\AuditLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AuditLogController extends Controller
{
    public function __construct(private readonly AuditLogService $audit)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['user_id', 'action', 'auditable_type', 'date_from', 'date_to', 'search']);

        $paginator = $this->audit->paginate((int) $request->integer('per_page', 15), $filters);

        return AuditLogResource::collection($paginator)->response();
    }

    public function show(string $auditLog): JsonResponse
    {
        return (new AuditLogDetailResource($this->audit->find($auditLog)))->response();
    }

    public function modules(): JsonResponse
    {
        return response()->json(['modules' => $this->audit->moduleOptions()]);
    }

    public function export(Request $request): BinaryFileResponse
    {
        $filters = $request->only(['user_id', 'action', 'auditable_type', 'date_from', 'date_to', 'search']);

        $fileName = sprintf('audit_logs_%s.xlsx', now()->format('Y-m-d_His'));

        return Excel::download(new AuditLogExport($this->audit, $filters), $fileName);
    }
}
