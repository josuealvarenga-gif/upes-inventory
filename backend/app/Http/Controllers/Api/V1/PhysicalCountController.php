<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\PhysicalCount\StorePhysicalCountItemAttachmentRequest;
use App\Http\Requests\PhysicalCount\StorePhysicalCountRequest;
use App\Http\Resources\AttachmentResource;
use App\Http\Resources\PhysicalCountResource;
use App\Services\PhysicalCountService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PhysicalCountController extends Controller
{
    public function __construct(private readonly PhysicalCountService $physicalCounts)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $counts = $this->physicalCounts->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['status', 'count_type', 'holder_id']),
        );

        return PhysicalCountResource::collection($counts)->response();
    }

    public function store(StorePhysicalCountRequest $request): JsonResponse
    {
        $count = $this->physicalCounts->create($request->validated(), Auth::guard('api')->user());

        return (new PhysicalCountResource($count))->response()->setStatusCode(201);
    }

    public function show(string $physicalCount): JsonResponse
    {
        return (new PhysicalCountResource($this->physicalCounts->find($physicalCount)))->response();
    }

    public function complete(string $physicalCount): JsonResponse
    {
        $count = $this->physicalCounts->complete($physicalCount, Auth::guard('api')->user());

        return (new PhysicalCountResource($count))->response();
    }

    public function storeItemAttachment(StorePhysicalCountItemAttachmentRequest $request, string $physicalCount, string $physicalCountItem): JsonResponse
    {
        $attachment = $this->physicalCounts->addItemAttachment(
            $physicalCount,
            $physicalCountItem,
            $request->file('file'),
            Auth::guard('api')->user(),
        );

        return (new AttachmentResource($attachment))->response()->setStatusCode(201);
    }
}
