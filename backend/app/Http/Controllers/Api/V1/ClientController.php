<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Client\StoreClientRequest;
use App\Http\Requests\Client\UpdateClientRequest;
use App\Http\Resources\ClientResource;
use App\Services\ClientService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClientController extends Controller
{
    public function __construct(private readonly ClientService $clients)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $clients = $this->clients->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['search']),
        );

        return ClientResource::collection($clients)->response();
    }

    public function store(StoreClientRequest $request): JsonResponse
    {
        $client = $this->clients->create($request->validated());

        return (new ClientResource($client))->response()->setStatusCode(201);
    }

    public function show(string $client): JsonResponse
    {
        return (new ClientResource($this->clients->find($client)))->response();
    }

    public function update(UpdateClientRequest $request, string $client): JsonResponse
    {
        $updated = $this->clients->update($client, $request->validated());

        return (new ClientResource($updated))->response();
    }

    public function destroy(string $client): JsonResponse
    {
        $this->clients->delete($client);

        return response()->json(['message' => 'Cliente eliminado correctamente.']);
    }
}
