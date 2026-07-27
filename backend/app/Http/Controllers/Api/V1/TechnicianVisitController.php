<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\TechnicianVisit\StoreTechnicianVisitRequest;
use App\Http\Requests\TechnicianVisit\UpdateTechnicianVisitRequest;
use App\Http\Resources\TechnicianVisitResource;
use App\Services\TechnicianVisitService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TechnicianVisitController extends Controller
{
    public function __construct(private readonly TechnicianVisitService $visits)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $visits = $this->visits->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['status', 'technician_id', 'date_from', 'date_to']),
        );

        return TechnicianVisitResource::collection($visits)->response();
    }

    public function store(StoreTechnicianVisitRequest $request): JsonResponse
    {
        $visit = $this->visits->create($request->validated(), Auth::guard('api')->user());

        return (new TechnicianVisitResource($visit))->response()->setStatusCode(201);
    }

    public function show(string $technicianVisit): JsonResponse
    {
        return (new TechnicianVisitResource($this->visits->find($technicianVisit)))->response();
    }

    public function update(UpdateTechnicianVisitRequest $request, string $technicianVisit): JsonResponse
    {
        return (new TechnicianVisitResource($this->visits->update($technicianVisit, $request->validated())))->response();
    }

    public function destroy(string $technicianVisit): JsonResponse
    {
        $this->visits->delete($technicianVisit);

        return response()->json(['message' => 'Visita eliminada correctamente.']);
    }
}
