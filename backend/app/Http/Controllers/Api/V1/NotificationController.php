<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\NotificationResource;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class NotificationController extends Controller
{
    public function __construct(private readonly NotificationService $notifications)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $notifications = $this->notifications->paginate(
            Auth::guard('api')->id(),
            (int) $request->integer('per_page', 15),
            $request->only(['is_read']),
        );

        return NotificationResource::collection($notifications)->response();
    }

    public function unreadCount(): JsonResponse
    {
        return response()->json(['count' => $this->notifications->unreadCount(Auth::guard('api')->id())]);
    }

    public function markAsRead(string $notification): JsonResponse
    {
        $record = $this->notifications->markAsRead($notification, Auth::guard('api')->id());

        return (new NotificationResource($record))->response();
    }
}
