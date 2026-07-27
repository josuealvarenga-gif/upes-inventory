<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Item\StoreItemRequest;
use App\Http\Requests\Item\UpdateItemRequest;
use App\Http\Resources\ItemResource;
use App\Services\ItemService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ItemController extends Controller
{
    public function __construct(private readonly ItemService $items)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $items = $this->items->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['search', 'category_id', 'location_id', 'supplier_id', 'type', 'low_stock']),
        );

        return ItemResource::collection($items)->response();
    }

    public function store(StoreItemRequest $request): JsonResponse
    {
        $item = $this->items->create($request->validated(), Auth::guard('api')->user());

        return (new ItemResource($item))->response()->setStatusCode(201);
    }

    public function show(string $item): JsonResponse
    {
        return (new ItemResource($this->items->find($item)))->response();
    }

    public function update(UpdateItemRequest $request, string $item): JsonResponse
    {
        $updated = $this->items->update($item, $request->validated());

        return (new ItemResource($updated))->response();
    }

    public function destroy(string $item): JsonResponse
    {
        $this->items->delete($item);

        return response()->json(['message' => 'Artículo eliminado correctamente.']);
    }
}
