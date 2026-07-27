<?php

namespace App\Services;

use App\Exceptions\ConflictException;
use App\Models\Category;
use App\Repositories\Contracts\CategoryRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class CategoryService
{
    public function __construct(private readonly CategoryRepositoryInterface $categories)
    {
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return $this->categories->paginate($perPage, $filters);
    }

    public function all(): Collection
    {
        return $this->categories->all();
    }

    public function find(string $id): Category
    {
        return $this->categories->findOrFail($id);
    }

    public function create(array $data): Category
    {
        return $this->categories->create($data);
    }

    public function update(string $id, array $data): Category
    {
        return $this->categories->update($id, $data);
    }

    public function delete(string $id): void
    {
        $category = $this->categories->findOrFail($id);

        if ($category->items()->exists()) {
            throw new ConflictException('No se puede eliminar la categoría porque tiene artículos asociados.');
        }

        $this->categories->delete($id);
    }
}
