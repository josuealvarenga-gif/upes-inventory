<?php

namespace App\Services;

use App\Models\Item;
use App\Models\User;
use App\Repositories\Contracts\ItemRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class ItemService
{
    public function __construct(
        private readonly ItemRepositoryInterface $items,
        private readonly StockMovementService $stockMovements,
    ) {
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return $this->items->paginate($perPage, $filters);
    }

    public function find(string $id): Item
    {
        return $this->items->findOrFail($id);
    }

    public function create(array $data, User $user): Item
    {
        $initialQuantity = (int) ($data['quantity'] ?? 0);
        $data['quantity'] = 0;

        $item = $this->items->create($data);

        if ($initialQuantity > 0) {
            $this->stockMovements->register($item->id, 'in', $initialQuantity, 'Stock inicial', $user);
        }

        return $this->items->findOrFail($item->id);
    }

    public function update(string $id, array $data): Item
    {
        unset($data['quantity']);

        return $this->items->update($id, $data);
    }

    public function delete(string $id): void
    {
        $this->items->delete($id);
    }

    public function lowStockCount(): int
    {
        return $this->items->countLowStock();
    }
}
