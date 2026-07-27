<?php

namespace App\Repositories\Contracts;

use App\Models\Location;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface LocationRepositoryInterface
{
    public function paginate(int $perPage = 15, array $filters = []): LengthAwarePaginator;

    public function all(array $filters = []): Collection;

    public function findOrFail(string $id): Location;

    public function create(array $data): Location;

    public function update(string $id, array $data): Location;

    public function delete(string $id): void;
}
