<?php

namespace App\Services;

use App\Models\Project;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class ProjectService
{
    private const RELATIONS = ['client'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return Project::query()
            ->with(self::RELATIONS)
            ->when($filters['client_id'] ?? null, fn (Builder $q, $v) => $q->where('client_id', $v))
            ->when($filters['status'] ?? null, fn (Builder $q, $v) => $q->where('status', $v))
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('name', 'ilike', "%{$search}%"))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): Project
    {
        return Project::with([...self::RELATIONS, 'holder'])->findOrFail($id);
    }

    public function create(array $data): Project
    {
        $project = Project::create($data);

        return $this->find($project->id);
    }

    public function update(string $id, array $data): Project
    {
        $project = Project::findOrFail($id);
        $project->update($data);

        return $this->find($project->id);
    }

    public function delete(string $id): void
    {
        $project = Project::findOrFail($id);
        $project->delete();
    }
}
