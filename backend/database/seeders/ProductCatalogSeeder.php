<?php

namespace Database\Seeders;

use App\Enums\ProductTypeEnum;
use App\Models\Category;
use App\Models\Item;
use App\Models\Location;
use Illuminate\Database\Seeder;

class ProductCatalogSeeder extends Seeder
{
    /**
     * Seeds a realistic catalog for an internet/TV/telephony installation company,
     * classified by type (equipo|material|herramienta|consumible) as requested.
     * Idempotent: safe to re-run without duplicating rows.
     */
    public function run(): void
    {
        $location = Location::query()->firstOrCreate(
            ['name' => 'Bodega Central'],
            ['description' => 'Bodega central de la empresa', 'type' => 'bodega_central']
        );

        if ($location->type !== 'bodega_central') {
            $location->update(['type' => 'bodega_central']);
        }

        $categories = [
            ProductTypeEnum::EQUIPO->value => Category::query()->firstOrCreate(
                ['name' => 'Equipos de Red'],
                ['description' => 'ONT, routers, decodificadores y equipos activos']
            ),
            ProductTypeEnum::MATERIAL->value => Category::query()->firstOrCreate(
                ['name' => 'Materiales de Instalación'],
                ['description' => 'Cables, conectores y ferretería de instalación']
            ),
            ProductTypeEnum::HERRAMIENTA->value => Category::query()->firstOrCreate(
                ['name' => 'Herramientas'],
                ['description' => 'Herramientas de fibra óptica y obra civil']
            ),
            ProductTypeEnum::CONSUMIBLE->value => Category::query()->firstOrCreate(
                ['name' => 'Consumibles'],
                ['description' => 'Insumos de consumo frecuente']
            ),
        ];

        foreach ($this->catalog() as $entry) {
            Item::query()->firstOrCreate(
                ['sku' => $entry['sku']],
                [
                    'name' => $entry['name'],
                    'brand' => $entry['brand'] ?? null,
                    'description' => $entry['name'],
                    'category_id' => $categories[$entry['type']]->id,
                    'location_id' => $location->id,
                    'type' => $entry['type'],
                    'unit' => $entry['unit'],
                    'quantity' => 0,
                    'min_stock' => $entry['min_stock'],
                    'unit_price' => $entry['unit_price'],
                    'warranty_months' => $entry['warranty_months'] ?? null,
                ]
            );
        }
    }

    private function catalog(): array
    {
        return [
            // Equipos (serializados)
            ['sku' => 'EQ-ONT-001', 'name' => 'ONT GPON', 'type' => 'equipo', 'unit' => 'unidad', 'min_stock' => 10, 'unit_price' => 45, 'warranty_months' => 12],
            ['sku' => 'EQ-ONU-001', 'name' => 'ONU', 'type' => 'equipo', 'unit' => 'unidad', 'min_stock' => 10, 'unit_price' => 40, 'warranty_months' => 12],
            ['sku' => 'EQ-RTR-001', 'name' => 'Router WiFi doble banda', 'type' => 'equipo', 'unit' => 'unidad', 'min_stock' => 15, 'unit_price' => 35, 'warranty_months' => 12],
            ['sku' => 'EQ-DEC-001', 'name' => 'Decodificador IPTV', 'type' => 'equipo', 'unit' => 'unidad', 'min_stock' => 10, 'unit_price' => 55, 'warranty_months' => 12],
            ['sku' => 'EQ-MOD-001', 'name' => 'Módem cable', 'type' => 'equipo', 'unit' => 'unidad', 'min_stock' => 10, 'unit_price' => 38, 'warranty_months' => 12],
            ['sku' => 'EQ-SW-001', 'name' => 'Switch 8 puertos', 'type' => 'equipo', 'unit' => 'unidad', 'min_stock' => 5, 'unit_price' => 60, 'warranty_months' => 24],
            ['sku' => 'EQ-AP-001', 'name' => 'Access Point', 'type' => 'equipo', 'unit' => 'unidad', 'min_stock' => 5, 'unit_price' => 70, 'warranty_months' => 24],

            // Materiales (por lote)
            ['sku' => 'MT-DROP-001', 'name' => 'Cable drop fibra óptica', 'type' => 'material', 'unit' => 'metro', 'min_stock' => 500, 'unit_price' => 0.35],
            ['sku' => 'MT-ADSS-001', 'name' => 'Cable ADSS', 'type' => 'material', 'unit' => 'metro', 'min_stock' => 300, 'unit_price' => 0.60],
            ['sku' => 'MT-PATCH-001', 'name' => 'Patch cord fibra óptica', 'type' => 'material', 'unit' => 'unidad', 'min_stock' => 50, 'unit_price' => 2.50],
            ['sku' => 'MT-PIGTAIL-001', 'name' => 'Pigtail SC/APC', 'type' => 'material', 'unit' => 'unidad', 'min_stock' => 100, 'unit_price' => 1.20],
            ['sku' => 'MT-SPLIT-001', 'name' => 'Splitter óptico 1x8', 'type' => 'material', 'unit' => 'unidad', 'min_stock' => 20, 'unit_price' => 8.00],
            ['sku' => 'MT-CONSCAPC-001', 'name' => 'Conector SC/APC', 'type' => 'material', 'unit' => 'unidad', 'min_stock' => 200, 'unit_price' => 0.90],
            ['sku' => 'MT-CONSCUPC-001', 'name' => 'Conector SC/UPC', 'type' => 'material', 'unit' => 'unidad', 'min_stock' => 200, 'unit_price' => 0.85],
            ['sku' => 'MT-GRAPA-001', 'name' => 'Grapa para cable drop', 'type' => 'material', 'unit' => 'caja', 'min_stock' => 20, 'unit_price' => 3.50],
            ['sku' => 'MT-CINCHO-001', 'name' => 'Cincho plástico', 'type' => 'material', 'unit' => 'caja', 'min_stock' => 30, 'unit_price' => 2.00],
            ['sku' => 'MT-CINTA-001', 'name' => 'Cinta aislante', 'type' => 'material', 'unit' => 'unidad', 'min_stock' => 40, 'unit_price' => 0.75],
            ['sku' => 'MT-CANALETA-001', 'name' => 'Canaleta PVC', 'type' => 'material', 'unit' => 'metro', 'min_stock' => 100, 'unit_price' => 0.55],
            ['sku' => 'MT-TAQUETE-001', 'name' => 'Taquete plástico', 'type' => 'material', 'unit' => 'caja', 'min_stock' => 20, 'unit_price' => 1.80],
            ['sku' => 'MT-TORNILLO-001', 'name' => 'Tornillo autorroscante', 'type' => 'material', 'unit' => 'caja', 'min_stock' => 20, 'unit_price' => 1.50],

            // Herramientas (préstamo)
            ['sku' => 'HR-FUS-001', 'name' => 'Fusionadora de fibra óptica', 'type' => 'herramienta', 'unit' => 'unidad', 'min_stock' => 2, 'unit_price' => 2500],
            ['sku' => 'HR-CLEAVER-001', 'name' => 'Cleaver', 'type' => 'herramienta', 'unit' => 'unidad', 'min_stock' => 2, 'unit_price' => 350],
            ['sku' => 'HR-PWRMETER-001', 'name' => 'Power meter óptico', 'type' => 'herramienta', 'unit' => 'unidad', 'min_stock' => 3, 'unit_price' => 180],
            ['sku' => 'HR-VFL-001', 'name' => 'VFL (localizador visual de fallas)', 'type' => 'herramienta', 'unit' => 'unidad', 'min_stock' => 3, 'unit_price' => 90],
            ['sku' => 'HR-PELADORA-001', 'name' => 'Peladora de fibra óptica', 'type' => 'herramienta', 'unit' => 'unidad', 'min_stock' => 5, 'unit_price' => 45],
            ['sku' => 'HR-ESCALERA-001', 'name' => 'Escalera de fibra de vidrio', 'type' => 'herramienta', 'unit' => 'unidad', 'min_stock' => 3, 'unit_price' => 220],
            ['sku' => 'HR-TALADRO-001', 'name' => 'Taladro percutor', 'type' => 'herramienta', 'unit' => 'unidad', 'min_stock' => 4, 'unit_price' => 95],

            // Consumibles
            ['sku' => 'CN-ALCOHOL-001', 'name' => 'Alcohol isopropílico', 'type' => 'consumible', 'unit' => 'litro', 'min_stock' => 20, 'unit_price' => 6.50],
            ['sku' => 'CN-TOALLA-001', 'name' => 'Toallas sin pelusa', 'type' => 'consumible', 'unit' => 'caja', 'min_stock' => 15, 'unit_price' => 8.00],
            ['sku' => 'CN-BROCA-001', 'name' => 'Broca para concreto', 'type' => 'consumible', 'unit' => 'unidad', 'min_stock' => 30, 'unit_price' => 2.20],
            ['sku' => 'CN-DISCO-001', 'name' => 'Disco de corte', 'type' => 'consumible', 'unit' => 'unidad', 'min_stock' => 30, 'unit_price' => 1.80],
            ['sku' => 'CN-BATERIA-001', 'name' => 'Batería recargable', 'type' => 'consumible', 'unit' => 'unidad', 'min_stock' => 20, 'unit_price' => 12.00],
        ];
    }
}
