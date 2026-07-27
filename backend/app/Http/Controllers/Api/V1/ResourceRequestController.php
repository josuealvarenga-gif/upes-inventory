<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ResourceRequest\DenyResourceRequestRequest;
use App\Http\Requests\ResourceRequest\StoreResourceRequestRequest;
use App\Http\Resources\ResourceRequestResource;
use App\Services\ResourceRequestService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class ResourceRequestController extends Controller
{
    public function __construct(private readonly ResourceRequestService $resourceRequests)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $requests = $this->resourceRequests->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['status']),
            Auth::guard('api')->user(),
        );

        return ResourceRequestResource::collection($requests)->response();
    }

    public function show(string $resourceRequest): JsonResponse
    {
        $record = $this->resourceRequests->find($resourceRequest);
        $user = Auth::guard('api')->user();

        if (! $user->isAdmin() && $record->user_id !== $user->id) {
            abort(403, 'No puedes ver esta solicitud.');
        }

        return (new ResourceRequestResource($record))->response();
    }

    public function store(StoreResourceRequestRequest $request): JsonResponse
    {
        $resourceRequest = $this->resourceRequests->create($request->validated(), Auth::guard('api')->user());

        return (new ResourceRequestResource($resourceRequest))->response()->setStatusCode(Response::HTTP_CREATED);
    }

    public function approve(string $resourceRequest): JsonResponse
    {
        $record = $this->resourceRequests->approve($resourceRequest, Auth::guard('api')->user());

        return (new ResourceRequestResource($record))->response();
    }

    public function deny(DenyResourceRequestRequest $request, string $resourceRequest): JsonResponse
    {
        $record = $this->resourceRequests->deny($resourceRequest, $request->validated('comment'), Auth::guard('api')->user());

        return (new ResourceRequestResource($record))->response();
    }

    public function pdf(string $resourceRequest): Response
    {
        $record = $this->resourceRequests->find($resourceRequest);
        $user = Auth::guard('api')->user();

        if (! $user->isAdmin() && $record->user_id !== $user->id) {
            abort(403, 'No puedes descargar esta solicitud.');
        }

        return $this->resourceRequests->buildPdf($resourceRequest)->download("solicitud-{$resourceRequest}.pdf");
    }
}
