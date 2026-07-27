<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Crew\StoreCrewRequest;
use App\Http\Requests\Crew\UpdateCrewRequest;
use App\Http\Resources\CrewResource;
use App\Services\CrewService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CrewController extends Controller
{
    public function __construct(private readonly CrewService $crews)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $crews = $this->crews->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['search']),
        );

        return CrewResource::collection($crews)->response();
    }

    public function store(StoreCrewRequest $request): JsonResponse
    {
        $crew = $this->crews->create($request->validated());

        return (new CrewResource($crew))->response()->setStatusCode(201);
    }

    public function show(string $crew): JsonResponse
    {
        return (new CrewResource($this->crews->find($crew)))->response();
    }

    public function update(UpdateCrewRequest $request, string $crew): JsonResponse
    {
        $updated = $this->crews->update($crew, $request->validated());

        return (new CrewResource($updated))->response();
    }

    public function destroy(string $crew): JsonResponse
    {
        $this->crews->delete($crew);

        return response()->json(['message' => 'Cuadrilla eliminada correctamente.']);
    }
}
