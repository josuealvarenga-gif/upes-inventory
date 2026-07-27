<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Vehicle\StoreVehicleRequest;
use App\Http\Requests\Vehicle\UpdateVehicleRequest;
use App\Http\Resources\VehicleResource;
use App\Services\VehicleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VehicleController extends Controller
{
    public function __construct(private readonly VehicleService $vehicles)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $vehicles = $this->vehicles->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['assigned_technician_id', 'search']),
        );

        return VehicleResource::collection($vehicles)->response();
    }

    public function store(StoreVehicleRequest $request): JsonResponse
    {
        $vehicle = $this->vehicles->create($request->validated());

        return (new VehicleResource($vehicle))->response()->setStatusCode(201);
    }

    public function show(string $vehicle): JsonResponse
    {
        return (new VehicleResource($this->vehicles->find($vehicle)))->response();
    }

    public function update(UpdateVehicleRequest $request, string $vehicle): JsonResponse
    {
        $updated = $this->vehicles->update($vehicle, $request->validated());

        return (new VehicleResource($updated))->response();
    }

    public function destroy(string $vehicle): JsonResponse
    {
        $this->vehicles->delete($vehicle);

        return response()->json(['message' => 'Vehículo eliminado correctamente.']);
    }
}
