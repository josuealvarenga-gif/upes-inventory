<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\AlertResource;
use App\Services\AlertService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AlertController extends Controller
{
    public function __construct(private readonly AlertService $alerts)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $alerts = $this->alerts->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['type', 'is_read']),
        );

        return AlertResource::collection($alerts)->response();
    }

    public function markAsRead(string $alert): JsonResponse
    {
        return (new AlertResource($this->alerts->markAsRead($alert)))->response();
    }

    public function unreadCount(): JsonResponse
    {
        return response()->json(['count' => $this->alerts->unreadCount()]);
    }
}
