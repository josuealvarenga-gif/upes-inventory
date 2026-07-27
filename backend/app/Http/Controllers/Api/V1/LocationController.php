<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Location\StoreLocationRequest;
use App\Http\Requests\Location\UpdateLocationRequest;
use App\Http\Resources\LocationResource;
use App\Services\LocationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    public function __construct(private readonly LocationService $locations)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $locations = $this->locations->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['search']),
        );

        return LocationResource::collection($locations)->response();
    }

    public function store(StoreLocationRequest $request): JsonResponse
    {
        $location = $this->locations->create($request->validated());

        return (new LocationResource($location))->response()->setStatusCode(201);
    }

    public function show(string $location): JsonResponse
    {
        return (new LocationResource($this->locations->find($location)))->response();
    }

    public function update(UpdateLocationRequest $request, string $location): JsonResponse
    {
        $updated = $this->locations->update($location, $request->validated());

        return (new LocationResource($updated))->response();
    }

    public function destroy(string $location): JsonResponse
    {
        $this->locations->delete($location);

        return response()->json(['message' => 'Ubicación eliminada correctamente.']);
    }
}
