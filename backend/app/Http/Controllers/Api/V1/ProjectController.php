<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends Controller
{
    public function __construct(private readonly ProjectService $projects)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $projects = $this->projects->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['client_id', 'status', 'search']),
        );

        return ProjectResource::collection($projects)->response();
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        $project = $this->projects->create($request->validated());

        return (new ProjectResource($project))->response()->setStatusCode(201);
    }

    public function show(string $project): JsonResponse
    {
        return (new ProjectResource($this->projects->find($project)))->response();
    }

    public function update(UpdateProjectRequest $request, string $project): JsonResponse
    {
        $updated = $this->projects->update($project, $request->validated());

        return (new ProjectResource($updated))->response();
    }

    public function destroy(string $project): JsonResponse
    {
        $this->projects->delete($project);

        return response()->json(['message' => 'Proyecto eliminado correctamente.']);
    }
}
