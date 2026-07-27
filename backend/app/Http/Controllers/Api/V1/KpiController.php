<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\KpiService;
use Illuminate\Http\JsonResponse;

class KpiController extends Controller
{
    public function __construct(private readonly KpiService $kpis)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json($this->kpis->summary());
    }
}
