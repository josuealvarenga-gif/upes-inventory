<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StockMovement\StoreStockMovementRequest;
use App\Http\Resources\StockMovementResource;
use App\Services\StockMovementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StockMovementController extends Controller
{
    private const FILTERABLE = ['item_id', 'type', 'subtype', 'holder_id', 'technician_id', 'vehicle_id', 'project_id', 'user_id', 'date_from', 'date_to'];

    private const CONTEXT_FIELDS = [
        'subtype', 'supplier_id', 'invoice_number', 'purchase_order_number', 'purchase_order_id',
        'lot_id', 'serial_id', 'holder_id', 'technician_id', 'crew_id', 'vehicle_id',
        'project_id', 'work_order_id', 'client_id',
    ];

    public function __construct(private readonly StockMovementService $stockMovements)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $movements = $this->stockMovements->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(self::FILTERABLE),
        );

        return StockMovementResource::collection($movements)->response();
    }

    public function kardex(Request $request, string $item): JsonResponse
    {
        $movements = $this->stockMovements->kardex(
            $item,
            $request->only(['date_from', 'date_to', 'holder_id']),
            (int) $request->integer('per_page', 20),
        );

        return StockMovementResource::collection($movements)->response();
    }

    public function store(StoreStockMovementRequest $request): JsonResponse
    {
        $movement = $this->stockMovements->register(
            $request->validated('item_id'),
            $request->validated('type'),
            (int) $request->validated('quantity'),
            $request->validated('note'),
            Auth::guard('api')->user(),
            $request->only(self::CONTEXT_FIELDS),
        );

        return (new StockMovementResource($movement))->response()->setStatusCode(201);
    }
}
