<?php

namespace App\Repositories\Contracts;

use App\Models\StockMovement;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

interface StockMovementRepositoryInterface
{
    public function paginate(int $perPage = 15, array $filters = []): LengthAwarePaginator;

    public function kardex(string $itemId, array $filters, int $perPage): LengthAwarePaginator;

    public function create(array $data): StockMovement;
}
