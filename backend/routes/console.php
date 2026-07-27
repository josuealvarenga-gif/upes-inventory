<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Genera diariamente las alertas de inventario (stock bajo, garantías por
// vencer, préstamos vencidos, sin movimiento, diferencias de conteo).
Schedule::command('inventory:generate-alerts')->daily();
