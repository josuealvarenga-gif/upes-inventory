<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\PurchaseRecommendationService;
use Illuminate\Http\JsonResponse;

class PurchaseRecommendationController extends Controller
{
    public function __construct(private readonly PurchaseRecommendationService $recommendations)
    {
    }

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => $this->recommendations->recommendations()->values(),
        ]);
    }
}
