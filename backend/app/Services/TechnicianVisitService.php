<?php

namespace App\Services;

use App\Models\TechnicianVisit;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;

class TechnicianVisitService
{
    private const RELATIONS = ['technician', 'client', 'workOrder', 'creator'];

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return $this->query($filters)
            ->with(self::RELATIONS)
            ->orderBy('scheduled_at', 'desc')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): TechnicianVisit
    {
        return TechnicianVisit::with(self::RELATIONS)->findOrFail($id);
    }

    public function create(array $data, User $user): TechnicianVisit
    {
        $visit = TechnicianVisit::create([
            'technician_id' => $data['technician_id'] ?? null,
            'client_id' => $data['client_id'] ?? null,
            'address' => $data['address'] ?? null,
            'visit_type' => $data['visit_type'],
            'scheduled_at' => $data['scheduled_at'],
            'status' => 'programada',
            'notes' => $data['notes'] ?? null,
            'created_by' => $user->id,
        ]);

        return $visit->fresh(self::RELATIONS);
    }

    public function update(string $id, array $data): TechnicianVisit
    {
        $visit = TechnicianVisit::findOrFail($id);
        $visit->update($data);

        return $visit->fresh(self::RELATIONS);
    }

    public function delete(string $id): void
    {
        TechnicianVisit::findOrFail($id)->delete();
    }

    public function forRange(string $dateFrom, string $dateTo): \Illuminate\Support\Collection
    {
        return $this->query(['date_from' => $dateFrom, 'date_to' => $dateTo])
            ->with(self::RELATIONS)
            ->get();
    }

    private function query(array $filters): Builder
    {
        return TechnicianVisit::query()
            ->when($filters['status'] ?? null, fn (Builder $q, $v) => $q->where('status', $v))
            ->when($filters['technician_id'] ?? null, fn (Builder $q, $v) => $q->where('technician_id', $v))
            ->when(
                $filters['date_from'] ?? null,
                fn (Builder $q, $v) => $q->whereDate('scheduled_at', '>=', $v)
            )
            ->when(
                $filters['date_to'] ?? null,
                fn (Builder $q, $v) => $q->whereDate('scheduled_at', '<=', $v)
            );
    }
}
