<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\InventoryHolderResource;
use App\Http\Resources\ItemLotResource;
use App\Http\Resources\ItemSerialResource;
use App\Services\InventoryHolderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InventoryHolderController extends Controller
{
    public function __construct(private readonly InventoryHolderService $holders)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $holders = $this->holders->all($request->only(['holder_type']));

        return InventoryHolderResource::collection($holders)->response();
    }

    public function show(string $holder): JsonResponse
    {
        $found = $this->holders->find($holder);

        return response()->json([
            'data' => new InventoryHolderResource($found),
            'serials' => ItemSerialResource::collection($found->serials),
            'lots' => ItemLotResource::collection($found->lots),
        ]);
    }
}
