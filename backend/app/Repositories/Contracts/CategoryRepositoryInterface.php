<?php

namespace App\Repositories\Contracts;

use App\Models\Category;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface CategoryRepositoryInterface
{
    public function paginate(int $perPage = 15, array $filters = []): LengthAwarePaginator;

    public function all(array $filters = []): Collection;

    public function findOrFail(string $id): Category;

    public function create(array $data): Category;

    public function update(string $id, array $data): Category;

    public function delete(string $id): void;
}
