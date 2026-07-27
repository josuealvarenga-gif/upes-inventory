<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ItemSerial\StoreItemSerialRequest;
use App\Http\Requests\ItemSerial\UpdateItemSerialRequest;
use App\Http\Resources\ItemSerialResource;
use App\Http\Resources\StockMovementResource;
use App\Http\Resources\TransferResource;
use App\Services\ItemSerialService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ItemSerialController extends Controller
{
    public function __construct(private readonly ItemSerialService $serials)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $serials = $this->serials->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['item_id', 'status', 'current_holder_id', 'client_id', 'search']),
        );

        return ItemSerialResource::collection($serials)->response();
    }

    public function store(StoreItemSerialRequest $request): JsonResponse
    {
        $serial = $this->serials->create($request->validated());

        return (new ItemSerialResource($serial))->response()->setStatusCode(201);
    }

    public function show(string $itemSerial): JsonResponse
    {
        return (new ItemSerialResource($this->serials->find($itemSerial)))->response();
    }

    public function update(UpdateItemSerialRequest $request, string $itemSerial): JsonResponse
    {
        return (new ItemSerialResource($this->serials->update($itemSerial, $request->validated())))->response();
    }

    public function traceability(string $itemSerial): JsonResponse
    {
        $trace = $this->serials->traceability($itemSerial);

        return response()->json([
            'serial' => new ItemSerialResource($trace['serial']),
            'movements' => StockMovementResource::collection($trace['movements']),
            'transfers' => TransferResource::collection($trace['transfers']),
        ]);
    }
}
