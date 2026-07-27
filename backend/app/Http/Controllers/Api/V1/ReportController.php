<?php

namespace App\Http\Controllers\Api\V1;

use App\Exports\ReportExport;
use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ReportController extends Controller
{
    public function __construct(private readonly ReportService $reports)
    {
    }

    public function index(Request $request, string $report): JsonResponse
    {
        $this->assertValidReport($report);

        $result = $this->reports->run($report, $request->only(['date_from', 'date_to', 'days', 'expiring_only']));

        return response()->json([
            'report' => $report,
            'columns' => $result['columns'],
            'data' => $result['rows'],
        ]);
    }

    public function export(Request $request, string $report): BinaryFileResponse
    {
        $this->assertValidReport($report);

        $result = $this->reports->run($report, $request->only(['date_from', 'date_to', 'days', 'expiring_only']));

        return Excel::download(
            new ReportExport($result['columns'], $result['rows']),
            sprintf('%s_%s.xlsx', $report, now()->format('Y-m-d_His')),
        );
    }

    public function list(): JsonResponse
    {
        return response()->json(['reports' => ReportService::REPORTS]);
    }

    private function assertValidReport(string $report): void
    {
        if (! in_array($report, ReportService::REPORTS, true)) {
            throw ValidationException::withMessages(['report' => 'El reporte solicitado no existe.']);
        }
    }
}
