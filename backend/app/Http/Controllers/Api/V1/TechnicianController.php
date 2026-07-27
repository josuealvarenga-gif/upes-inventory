<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Technician\StoreTechnicianRequest;
use App\Http\Requests\Technician\UpdateTechnicianRequest;
use App\Http\Resources\TechnicianResource;
use App\Services\TechnicianService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TechnicianController extends Controller
{
    public function __construct(private readonly TechnicianService $technicians)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $technicians = $this->technicians->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['crew_id', 'search']),
        );

        return TechnicianResource::collection($technicians)->response();
    }

    public function store(StoreTechnicianRequest $request): JsonResponse
    {
        $technician = $this->technicians->create($request->validated());

        return (new TechnicianResource($technician))->response()->setStatusCode(201);
    }

    public function show(string $technician): JsonResponse
    {
        return (new TechnicianResource($this->technicians->find($technician)))->response();
    }

    public function update(UpdateTechnicianRequest $request, string $technician): JsonResponse
    {
        $updated = $this->technicians->update($technician, $request->validated());

        return (new TechnicianResource($updated))->response();
    }

    public function destroy(string $technician): JsonResponse
    {
        $this->technicians->delete($technician);

        return response()->json(['message' => 'Técnico eliminado correctamente.']);
    }
}
