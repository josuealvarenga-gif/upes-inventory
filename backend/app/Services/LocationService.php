<?php

namespace App\Services;

use App\Exceptions\ConflictException;
use App\Models\Location;
use App\Repositories\Contracts\LocationRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class LocationService
{
    public function __construct(private readonly LocationRepositoryInterface $locations)
    {
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return $this->locations->paginate($perPage, $filters);
    }

    public function all(): Collection
    {
        return $this->locations->all();
    }

    public function find(string $id): Location
    {
        return $this->locations->findOrFail($id);
    }

    public function create(array $data): Location
    {
        return $this->locations->create($data);
    }

    public function update(string $id, array $data): Location
    {
        return $this->locations->update($id, $data);
    }

    public function delete(string $id): void
    {
        $location = $this->locations->findOrFail($id);

        if ($location->items()->exists()) {
            throw new ConflictException('No se puede eliminar la ubicación porque tiene artículos asociados.');
        }

        $this->locations->delete($id);
    }
}
