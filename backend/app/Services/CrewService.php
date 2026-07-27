<?php

namespace App\Services;

use App\Exceptions\ConflictException;
use App\Models\Crew;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class CrewService
{
    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return Crew::query()
            ->withCount('technicians')
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('name', 'ilike', "%{$search}%"))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): Crew
    {
        return Crew::query()->withCount('technicians')->findOrFail($id);
    }

    public function create(array $data): Crew
    {
        $crew = Crew::create($data);

        return $this->find($crew->id);
    }

    public function update(string $id, array $data): Crew
    {
        $crew = Crew::findOrFail($id);
        $crew->update($data);

        return $this->find($crew->id);
    }

    public function delete(string $id): void
    {
        $crew = Crew::findOrFail($id);

        if ($crew->technicians()->exists()) {
            throw new ConflictException('No se puede eliminar la cuadrilla porque tiene técnicos asignados.');
        }

        $crew->delete();
    }
}
