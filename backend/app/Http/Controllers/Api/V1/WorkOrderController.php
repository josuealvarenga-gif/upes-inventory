<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\WorkOrder\CloseWorkOrderRequest;
use App\Http\Requests\WorkOrder\StoreWorkOrderRequest;
use App\Http\Requests\WorkOrder\UpdateWorkOrderRequest;
use App\Http\Resources\WorkOrderResource;
use App\Services\WorkOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class WorkOrderController extends Controller
{
    public function __construct(private readonly WorkOrderService $workOrders)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $workOrders = $this->workOrders->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['client_id', 'status', 'search']),
        );

        return WorkOrderResource::collection($workOrders)->response();
    }

    public function store(StoreWorkOrderRequest $request): JsonResponse
    {
        $workOrder = $this->workOrders->create($request->validated());

        return (new WorkOrderResource($workOrder))->response()->setStatusCode(201);
    }

    public function show(string $workOrder): JsonResponse
    {
        return (new WorkOrderResource($this->workOrders->find($workOrder)))->response();
    }

    public function update(UpdateWorkOrderRequest $request, string $workOrder): JsonResponse
    {
        $updated = $this->workOrders->update($workOrder, $request->validated());

        return (new WorkOrderResource($updated))->response();
    }

    public function destroy(string $workOrder): JsonResponse
    {
        $this->workOrders->delete($workOrder);

        return response()->json(['message' => 'Orden de trabajo eliminada correctamente.']);
    }

    public function close(CloseWorkOrderRequest $request, string $workOrder): JsonResponse
    {
        $closed = $this->workOrders->close(
            $workOrder,
            $request->validated('materials_used', []),
            Auth::guard('api')->user(),
        );

        return (new WorkOrderResource($closed))->response();
    }
}
