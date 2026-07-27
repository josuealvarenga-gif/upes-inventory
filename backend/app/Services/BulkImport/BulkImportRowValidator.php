<?php

namespace App\Services\BulkImport;

use App\Enums\ProductTypeEnum;
use App\Enums\SerialStatusEnum;
use App\Models\Category;
use App\Models\Item;
use App\Models\ItemLot;
use App\Models\ItemSerial;
use App\Models\Location;
use App\Models\Supplier;

/**
 * Validates one raw spreadsheet row at a time against the rules a
 * StoreItemRequest/StoreItemSerialRequest/StoreItemLotRequest would apply,
 * resolving human-typed names (category/location/supplier/SKU) into the ids
 * the underlying services expect. Tracks SKUs/serials/lot codes seen earlier
 * in the same file so in-file duplicates are caught, not just DB duplicates.
 */
class BulkImportRowValidator
{
    private array $seenSkus = [];

    private array $seenSerials = [];

    private array $seenLotCodes = [];

    public function validate(string $type, array $row): array
    {
        return match ($type) {
            'items' => $this->validateItem($row),
            'item_serials' => $this->validateItemSerial($row),
            'item_lots' => $this->validateItemLot($row),
            default => ['data' => [], 'errors' => ['Tipo de carga masiva desconocido.']],
        };
    }

    private function validateItem(array $row): array
    {
        $errors = [];
        $sku = trim((string) ($row['sku'] ?? ''));
        $name = trim((string) ($row['nombre'] ?? ''));
        $type = strtolower(trim((string) ($row['tipo'] ?? '')));
        $categoryName = trim((string) ($row['categoria'] ?? ''));
        $locationName = trim((string) ($row['ubicacion'] ?? ''));
        $supplierName = trim((string) ($row['proveedor'] ?? ''));

        if ($sku === '') {
            $errors[] = 'SKU es obligatorio.';
        } elseif (isset($this->seenSkus[$sku])) {
            $errors[] = "El SKU \"{$sku}\" está repetido en el archivo.";
        } elseif (Item::query()->where('sku', $sku)->exists()) {
            $errors[] = "Ya existe un artículo con el SKU \"{$sku}\".";
        }

        if ($name === '') {
            $errors[] = 'Nombre es obligatorio.';
        }

        if ($type === '') {
            $errors[] = 'Tipo es obligatorio.';
        } elseif (! in_array($type, ProductTypeEnum::values(), true)) {
            $errors[] = "Tipo \"{$type}\" inválido. Debe ser uno de: ".implode(', ', ProductTypeEnum::values()).'.';
        }

        $category = null;
        if ($categoryName === '') {
            $errors[] = 'Categoría es obligatoria.';
        } else {
            $category = Category::query()->whereRaw('LOWER(name) = ?', [mb_strtolower($categoryName)])->first();
            if (! $category) {
                $errors[] = "No existe una categoría llamada \"{$categoryName}\".";
            }
        }

        $location = null;
        if ($locationName === '') {
            $errors[] = 'Ubicación es obligatoria.';
        } else {
            $location = Location::query()->whereRaw('LOWER(name) = ?', [mb_strtolower($locationName)])->first();
            if (! $location) {
                $errors[] = "No existe una ubicación llamada \"{$locationName}\".";
            }
        }

        $supplier = null;
        if ($supplierName !== '') {
            $supplier = Supplier::query()->whereRaw('LOWER(name) = ?', [mb_strtolower($supplierName)])->first();
            if (! $supplier) {
                $errors[] = "No existe un proveedor llamado \"{$supplierName}\".";
            }
        }

        if ($sku !== '' && empty($errors)) {
            $this->seenSkus[$sku] = true;
        }

        $data = [
            'sku' => $sku,
            'name' => $name,
            'description' => $this->nullableString($row['descripcion'] ?? null),
            'type' => $type,
            'category_id' => $category?->id,
            'location_id' => $location?->id,
            'supplier_id' => $supplier?->id,
            'quantity' => $this->toInt($row['cantidad'] ?? 0),
            'unit_price' => $this->toFloat($row['precio_unitario'] ?? 0),
            'min_stock' => $this->toInt($row['stock_minimo'] ?? 0),
            'max_stock' => $this->toNullableInt($row['stock_maximo'] ?? null),
            'unit' => trim((string) ($row['unidad_de_medida'] ?? '')) ?: 'unidad',
            'brand' => $this->nullableString($row['marca'] ?? null),
            'model' => $this->nullableString($row['modelo'] ?? null),
            'warranty_months' => $this->toNullableInt($row['garantia_meses'] ?? null),
        ];

        return ['data' => $data, 'errors' => $errors];
    }

    private function validateItemSerial(array $row): array
    {
        $errors = [];
        $sku = trim((string) ($row['sku'] ?? ''));
        $serialNumber = trim((string) ($row['numero_de_serie'] ?? ''));
        $supplierName = trim((string) ($row['proveedor'] ?? ''));
        $locationName = trim((string) ($row['ubicacion_actual'] ?? ''));
        $status = strtolower(trim((string) ($row['estado'] ?? ''))) ?: SerialStatusEnum::EN_BODEGA->value;

        $item = null;
        if ($sku === '') {
            $errors[] = 'SKU es obligatorio.';
        } else {
            $item = Item::query()->where('sku', $sku)->first();
            if (! $item) {
                $errors[] = "No existe un artículo con el SKU \"{$sku}\".";
            }
        }

        if ($serialNumber === '') {
            $errors[] = 'Número de serie es obligatorio.';
        } elseif (isset($this->seenSerials[$serialNumber])) {
            $errors[] = "El número de serie \"{$serialNumber}\" está repetido en el archivo.";
        } elseif (ItemSerial::query()->where('serial_number', $serialNumber)->exists()) {
            $errors[] = "Ya existe un número de serie \"{$serialNumber}\".";
        }

        if (! in_array($status, SerialStatusEnum::values(), true)) {
            $errors[] = "Estado \"{$status}\" inválido. Debe ser uno de: ".implode(', ', SerialStatusEnum::values()).'.';
        }

        $supplier = null;
        if ($supplierName !== '') {
            $supplier = Supplier::query()->whereRaw('LOWER(name) = ?', [mb_strtolower($supplierName)])->first();
            if (! $supplier) {
                $errors[] = "No existe un proveedor llamado \"{$supplierName}\".";
            }
        }

        $holderId = null;
        if ($locationName !== '') {
            $location = Location::query()->with('holder')->whereRaw('LOWER(name) = ?', [mb_strtolower($locationName)])->first();
            if (! $location || ! $location->holder) {
                $errors[] = "No existe una ubicación llamada \"{$locationName}\".";
            } else {
                $holderId = $location->holder->id;
            }
        }

        if ($serialNumber !== '' && empty($errors)) {
            $this->seenSerials[$serialNumber] = true;
        }

        $data = [
            'item_id' => $item?->id,
            'serial_number' => $serialNumber,
            'purchase_date' => $this->nullableString($row['fecha_de_compra'] ?? null),
            'supplier_id' => $supplier?->id,
            'current_holder_id' => $holderId,
            'status' => $status,
        ];

        return ['data' => $data, 'errors' => $errors];
    }

    private function validateItemLot(array $row): array
    {
        $errors = [];
        $sku = trim((string) ($row['sku'] ?? ''));
        $lotCode = trim((string) ($row['codigo_de_lote'] ?? ''));
        $supplierName = trim((string) ($row['proveedor'] ?? ''));
        $locationName = trim((string) ($row['ubicacion_actual'] ?? ''));

        $item = null;
        if ($sku === '') {
            $errors[] = 'SKU es obligatorio.';
        } else {
            $item = Item::query()->where('sku', $sku)->first();
            if (! $item) {
                $errors[] = "No existe un artículo con el SKU \"{$sku}\".";
            }
        }

        $dedupeKey = $sku.'|'.$lotCode;
        if ($lotCode === '') {
            $errors[] = 'Código de lote es obligatorio.';
        } elseif (isset($this->seenLotCodes[$dedupeKey])) {
            $errors[] = "El código de lote \"{$lotCode}\" está repetido en el archivo para este SKU.";
        } elseif ($item && ItemLot::query()->where('item_id', $item->id)->where('lot_code', $lotCode)->exists()) {
            $errors[] = "Ya existe un lote \"{$lotCode}\" para este artículo.";
        }

        $quantity = $row['cantidad'] ?? null;
        if ($quantity === null || $quantity === '') {
            $errors[] = 'Cantidad es obligatoria.';
        }

        $unitCost = $row['costo_unitario'] ?? null;
        if ($unitCost === null || $unitCost === '') {
            $errors[] = 'Costo unitario es obligatorio.';
        }

        $supplier = null;
        if ($supplierName !== '') {
            $supplier = Supplier::query()->whereRaw('LOWER(name) = ?', [mb_strtolower($supplierName)])->first();
            if (! $supplier) {
                $errors[] = "No existe un proveedor llamado \"{$supplierName}\".";
            }
        }

        $holderId = null;
        if ($locationName !== '') {
            $location = Location::query()->with('holder')->whereRaw('LOWER(name) = ?', [mb_strtolower($locationName)])->first();
            if (! $location || ! $location->holder) {
                $errors[] = "No existe una ubicación llamada \"{$locationName}\".";
            } else {
                $holderId = $location->holder->id;
            }
        }

        if ($lotCode !== '' && empty($errors)) {
            $this->seenLotCodes[$dedupeKey] = true;
        }

        $data = [
            'item_id' => $item?->id,
            'lot_code' => $lotCode,
            'quantity' => $this->toFloat($quantity ?? 0),
            'supplier_id' => $supplier?->id,
            'received_at' => $this->nullableString($row['fecha_de_recepcion'] ?? null),
            'expires_at' => $this->nullableString($row['fecha_de_vencimiento'] ?? null),
            'unit_cost' => $this->toFloat($unitCost ?? 0),
            'current_holder_id' => $holderId,
        ];

        return ['data' => $data, 'errors' => $errors];
    }

    private function nullableString(mixed $value): ?string
    {
        $value = trim((string) ($value ?? ''));

        return $value === '' ? null : $value;
    }

    private function toInt(mixed $value): int
    {
        return (int) (is_numeric($value) ? $value : 0);
    }

    private function toNullableInt(mixed $value): ?int
    {
        return is_numeric($value) ? (int) $value : null;
    }

    private function toFloat(mixed $value): float
    {
        return (float) (is_numeric($value) ? $value : 0);
    }
}
