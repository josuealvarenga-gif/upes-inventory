<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ItemLot\StoreItemLotRequest;
use App\Http\Requests\ItemLot\UpdateItemLotRequest;
use App\Http\Resources\ItemLotResource;
use App\Services\ItemLotService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ItemLotController extends Controller
{
    public function __construct(private readonly ItemLotService $lots)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $lots = $this->lots->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['item_id', 'current_holder_id', 'search']),
        );

        return ItemLotResource::collection($lots)->response();
    }

    public function store(StoreItemLotRequest $request): JsonResponse
    {
        $lot = $this->lots->create($request->validated());

        return (new ItemLotResource($lot))->response()->setStatusCode(201);
    }

    public function show(string $itemLot): JsonResponse
    {
        return (new ItemLotResource($this->lots->find($itemLot)))->response();
    }

    public function update(UpdateItemLotRequest $request, string $itemLot): JsonResponse
    {
        return (new ItemLotResource($this->lots->update($itemLot, $request->validated())))->response();
    }
}
