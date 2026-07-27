<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\DailySummaryService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class DailySummaryController extends Controller
{
    public function __construct(private readonly DailySummaryService $dailySummary)
    {
    }

    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d'],
        ]);

        $date = $validated['date'] ?? now()->format('Y-m-d');

        $pdf = $this->dailySummary->buildPdf($date);

        return $pdf->download("resumen-diario-{$date}.pdf");
    }
}
