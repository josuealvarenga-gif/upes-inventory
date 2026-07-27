<?php

namespace App\Services;

use App\Exceptions\ConflictException;
use App\Models\Technician;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class TechnicianService
{
    private const RELATIONS = ['user', 'crew'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return Technician::query()
            ->with(self::RELATIONS)
            ->when($filters['crew_id'] ?? null, fn (Builder $q, $v) => $q->where('crew_id', $v))
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('name', 'ilike', "%{$search}%"))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): Technician
    {
        return Technician::with([...self::RELATIONS, 'holder'])->findOrFail($id);
    }

    public function create(array $data): Technician
    {
        $technician = Technician::create($data);

        return $this->find($technician->id);
    }

    public function update(string $id, array $data): Technician
    {
        $technician = Technician::findOrFail($id);
        $technician->update($data);

        return $this->find($technician->id);
    }

    public function delete(string $id): void
    {
        $technician = Technician::findOrFail($id);

        if ($technician->vehicles()->exists() || $technician->toolLoans()->exists()) {
            throw new ConflictException('No se puede eliminar el técnico porque tiene vehículos o préstamos asociados.');
        }

        $technician->delete();
    }
}
