<?php

namespace App\Services;

use App\Models\Vehicle;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class VehicleService
{
    private const RELATIONS = ['assignedTechnician'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return Vehicle::query()
            ->with(self::RELATIONS)
            ->when($filters['assigned_technician_id'] ?? null, fn (Builder $q, $v) => $q->where('assigned_technician_id', $v))
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('plate', 'ilike', "%{$search}%"))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): Vehicle
    {
        return Vehicle::with([...self::RELATIONS, 'holder'])->findOrFail($id);
    }

    public function create(array $data): Vehicle
    {
        $vehicle = Vehicle::create($data);

        return $this->find($vehicle->id);
    }

    public function update(string $id, array $data): Vehicle
    {
        $vehicle = Vehicle::findOrFail($id);
        $vehicle->update($data);

        return $this->find($vehicle->id);
    }

    public function delete(string $id): void
    {
        $vehicle = Vehicle::findOrFail($id);
        $vehicle->delete();
    }
}
