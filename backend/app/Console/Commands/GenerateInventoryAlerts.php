<?php

namespace App\Console\Commands;

use App\Services\AlertService;
use Illuminate\Console\Command;

class GenerateInventoryAlerts extends Command
{
    protected $signature = 'inventory:generate-alerts';

    protected $description = 'Ejecuta todas las verificaciones de inventario y genera las alertas correspondientes (stock bajo, garantías por vencer, préstamos vencidos, sin movimiento, diferencias de conteo).';

    public function handle(AlertService $alerts): int
    {
        $this->info('Generando alertas de inventario...');

        $summary = $alerts->runAllChecks();

        $labels = [
            'stock_bajo' => 'Stock bajo',
            'garantia_por_vencer' => 'Garantías por vencer',
            'prestamo_vencido' => 'Préstamos vencidos',
            'sin_movimiento' => 'Sin movimiento',
            'diferencia_conteo' => 'Diferencias de conteo',
        ];

        foreach ($summary as $key => $result) {
            $label = $labels[$key] ?? $key;

            if (is_int($result)) {
                $this->info("- {$label}: {$result} alerta(s) creada(s)");
            } else {
                $this->warn("- {$label}: {$result}");
            }
        }

        $this->info('Proceso de generación de alertas finalizado.');

        return self::SUCCESS;
    }
}
