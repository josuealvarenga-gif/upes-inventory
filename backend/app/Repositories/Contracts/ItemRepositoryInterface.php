<?php

namespace App\Repositories\Contracts;

use App\Models\Item;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface ItemRepositoryInterface
{
    public function paginate(int $perPage = 15, array $filters = []): LengthAwarePaginator;

    public function findOrFail(string $id): Item;

    public function create(array $data): Item;

    public function update(string $id, array $data): Item;

    public function delete(string $id): void;

    public function countLowStock(): int;
}
