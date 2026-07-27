<?php

namespace App\Services;

use App\Exceptions\ConflictException;
use App\Models\Client;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ClientService
{
    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return Client::query()
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('name', 'ilike', "%{$search}%"))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): Client
    {
        return Client::findOrFail($id);
    }

    public function create(array $data): Client
    {
        return Client::create($data);
    }

    public function update(string $id, array $data): Client
    {
        $client = Client::findOrFail($id);
        $client->update($data);

        return $client;
    }

    public function delete(string $id): void
    {
        $client = Client::findOrFail($id);

        if ($client->projects()->exists() || $client->workOrders()->exists()) {
            throw new ConflictException('No se puede eliminar el cliente porque tiene proyectos u órdenes de trabajo asociadas.');
        }

        $client->delete();
    }
}
