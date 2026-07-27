<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Supplier\StoreSupplierRequest;
use App\Http\Requests\Supplier\UpdateSupplierRequest;
use App\Http\Resources\SupplierResource;
use App\Services\SupplierService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    public function __construct(private readonly SupplierService $suppliers)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $suppliers = $this->suppliers->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['search']),
        );

        return SupplierResource::collection($suppliers)->response();
    }

    public function store(StoreSupplierRequest $request): JsonResponse
    {
        $supplier = $this->suppliers->create($request->validated());

        return (new SupplierResource($supplier))->response()->setStatusCode(201);
    }

    public function show(string $supplier): JsonResponse
    {
        return (new SupplierResource($this->suppliers->find($supplier)))->response();
    }

    public function update(UpdateSupplierRequest $request, string $supplier): JsonResponse
    {
        $updated = $this->suppliers->update($supplier, $request->validated());

        return (new SupplierResource($updated))->response();
    }

    public function destroy(string $supplier): JsonResponse
    {
        $this->suppliers->delete($supplier);

        return response()->json(['message' => 'Proveedor eliminado correctamente.']);
    }
}
