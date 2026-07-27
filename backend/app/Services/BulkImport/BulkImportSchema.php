<?php

namespace App\Services\BulkImport;

/**
 * Column layout + example rows shared between the downloadable Excel template
 * and the row-by-row validation, so the file a user fills in always lines up
 * with what the preview/confirm endpoints expect. Column "key" is the slug
 * Maatwebsite\Excel produces from the Spanish "label" heading (WithHeadingRow
 * lower-cases and underscores it), so label wording changes must stay in sync
 * with the key below.
 */
class BulkImportSchema
{
    /**
     * @return array<int, array{key: string, label: string, required: bool, hint: string}>
     */
    public static function columns(string $type): array
    {
        return match ($type) {
            'items' => [
                ['key' => 'sku', 'label' => 'SKU', 'required' => true, 'hint' => 'Código único del artículo. No debe repetirse con uno ya existente.'],
                ['key' => 'nombre', 'label' => 'Nombre', 'required' => true, 'hint' => 'Nombre descriptivo del artículo.'],
                ['key' => 'descripcion', 'label' => 'Descripción', 'required' => false, 'hint' => 'Texto libre, opcional.'],
                ['key' => 'tipo', 'label' => 'Tipo', 'required' => true, 'hint' => 'Uno de: equipo, material, herramienta, consumible.'],
                ['key' => 'categoria', 'label' => 'Categoría', 'required' => true, 'hint' => 'Debe coincidir EXACTAMENTE con el nombre de una categoría ya existente en el sistema.'],
                ['key' => 'ubicacion', 'label' => 'Ubicación', 'required' => true, 'hint' => 'Debe coincidir EXACTAMENTE con el nombre de una ubicación ya existente en el sistema.'],
                ['key' => 'proveedor', 'label' => 'Proveedor', 'required' => false, 'hint' => 'Nombre de un proveedor ya existente. Déjalo vacío si no aplica.'],
                ['key' => 'cantidad', 'label' => 'Cantidad', 'required' => false, 'hint' => 'Número entero, stock inicial. 0 si no aplica.'],
                ['key' => 'precio_unitario', 'label' => 'Precio unitario', 'required' => false, 'hint' => 'Número decimal, ej. 45.50.'],
                ['key' => 'stock_minimo', 'label' => 'Stock mínimo', 'required' => false, 'hint' => 'Número entero.'],
                ['key' => 'stock_maximo', 'label' => 'Stock máximo', 'required' => false, 'hint' => 'Número entero, opcional.'],
                ['key' => 'unidad_de_medida', 'label' => 'Unidad de medida', 'required' => false, 'hint' => 'Ej. unidad, metro, caja.'],
                ['key' => 'marca', 'label' => 'Marca', 'required' => false, 'hint' => 'Texto libre, opcional.'],
                ['key' => 'modelo', 'label' => 'Modelo', 'required' => false, 'hint' => 'Texto libre, opcional.'],
                ['key' => 'garantia_meses', 'label' => 'Garantía (meses)', 'required' => false, 'hint' => 'Número entero de meses de garantía, opcional.'],
            ],
            'item_serials' => [
                ['key' => 'sku', 'label' => 'SKU', 'required' => true, 'hint' => 'SKU del artículo ya existente al que pertenece este número de serie.'],
                ['key' => 'numero_de_serie', 'label' => 'Número de serie', 'required' => true, 'hint' => 'Único, no debe repetirse con uno ya existente.'],
                ['key' => 'fecha_de_compra', 'label' => 'Fecha de compra', 'required' => false, 'hint' => 'Formato AAAA-MM-DD, opcional.'],
                ['key' => 'proveedor', 'label' => 'Proveedor', 'required' => false, 'hint' => 'Nombre de un proveedor ya existente, opcional.'],
                ['key' => 'ubicacion_actual', 'label' => 'Ubicación actual', 'required' => false, 'hint' => 'Nombre de una ubicación (bodega) ya existente, opcional.'],
                ['key' => 'estado', 'label' => 'Estado', 'required' => false, 'hint' => 'Uno de: en_bodega, asignado, instalado, en_reparacion, baja. Por defecto en_bodega.'],
            ],
            'item_lots' => [
                ['key' => 'sku', 'label' => 'SKU', 'required' => true, 'hint' => 'SKU del artículo ya existente al que pertenece este lote.'],
                ['key' => 'codigo_de_lote', 'label' => 'Código de lote', 'required' => true, 'hint' => 'No debe repetirse para el mismo artículo.'],
                ['key' => 'cantidad', 'label' => 'Cantidad', 'required' => true, 'hint' => 'Número decimal.'],
                ['key' => 'proveedor', 'label' => 'Proveedor', 'required' => false, 'hint' => 'Nombre de un proveedor ya existente, opcional.'],
                ['key' => 'fecha_de_recepcion', 'label' => 'Fecha de recepción', 'required' => false, 'hint' => 'Formato AAAA-MM-DD, opcional.'],
                ['key' => 'fecha_de_vencimiento', 'label' => 'Fecha de vencimiento', 'required' => false, 'hint' => 'Formato AAAA-MM-DD, opcional.'],
                ['key' => 'costo_unitario', 'label' => 'Costo unitario', 'required' => true, 'hint' => 'Número decimal.'],
                ['key' => 'ubicacion_actual', 'label' => 'Ubicación actual', 'required' => false, 'hint' => 'Nombre de una ubicación (bodega) ya existente, opcional.'],
            ],
            default => [],
        };
    }

    /**
     * @return array<int, array<string, mixed>> example rows keyed by label
     */
    public static function exampleRows(string $type): array
    {
        return match ($type) {
            'items' => [
                [
                    'SKU' => 'EQ-ONT-100', 'Nombre' => 'ONT GPON Huawei HG8245',
                    'Descripción' => 'Terminal óptico de red para clientes residenciales', 'Tipo' => 'equipo',
                    'Categoría' => 'Electrónica', 'Ubicación' => 'Bodega Central', 'Proveedor' => 'Proveedor de Prueba',
                    'Cantidad' => 25, 'Precio unitario' => 45.50, 'Stock mínimo' => 10, 'Stock máximo' => 100,
                    'Unidad de medida' => 'unidad', 'Marca' => 'Huawei', 'Modelo' => 'HG8245', 'Garantía (meses)' => 12,
                ],
                [
                    'SKU' => 'MAT-CABLE-DROP-01', 'Nombre' => 'Cable drop óptico 1 hilo',
                    'Descripción' => 'Rollo de cable de fibra óptica tipo drop para acometidas', 'Tipo' => 'material',
                    'Categoría' => 'Electrónica', 'Ubicación' => 'Bodega Central', 'Proveedor' => 'Proveedor de Prueba',
                    'Cantidad' => 500, 'Precio unitario' => 0.35, 'Stock mínimo' => 100, 'Stock máximo' => 2000,
                    'Unidad de medida' => 'metro', 'Marca' => '', 'Modelo' => '', 'Garantía (meses)' => '',
                ],
            ],
            'item_serials' => [
                [
                    'SKU' => 'EQ-ONT-100', 'Número de serie' => 'HWTC12345678', 'Fecha de compra' => '2026-01-15',
                    'Proveedor' => 'Proveedor de Prueba', 'Ubicación actual' => 'Bodega Central', 'Estado' => 'en_bodega',
                ],
            ],
            'item_lots' => [
                [
                    'SKU' => 'MAT-CABLE-DROP-01', 'Código de lote' => 'LOTE-2026-001', 'Cantidad' => 500,
                    'Proveedor' => 'Proveedor de Prueba', 'Fecha de recepción' => '2026-01-10',
                    'Fecha de vencimiento' => '', 'Costo unitario' => 0.30, 'Ubicación actual' => 'Bodega Central',
                ],
            ],
            default => [],
        };
    }
}
