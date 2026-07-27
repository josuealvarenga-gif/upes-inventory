<?php

namespace App\Services;

use App\Exceptions\ConflictException;
use App\Models\Supplier;
use App\Repositories\Contracts\SupplierRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class SupplierService
{
    public function __construct(private readonly SupplierRepositoryInterface $suppliers)
    {
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return $this->suppliers->paginate($perPage, $filters);
    }

    public function all(): Collection
    {
        return $this->suppliers->all();
    }

    public function find(string $id): Supplier
    {
        return $this->suppliers->findOrFail($id);
    }

    public function create(array $data): Supplier
    {
        return $this->suppliers->create($data);
    }

    public function update(string $id, array $data): Supplier
    {
        return $this->suppliers->update($id, $data);
    }

    public function delete(string $id): void
    {
        $supplier = $this->suppliers->findOrFail($id);

        if ($supplier->items()->exists()) {
            throw new ConflictException('No se puede eliminar el proveedor porque tiene artículos asociados.');
        }

        $this->suppliers->delete($id);
    }
}
