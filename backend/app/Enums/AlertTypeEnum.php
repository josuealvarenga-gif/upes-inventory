<?php

namespace App\Enums;

enum AlertTypeEnum: string
{
    case STOCK_BAJO = 'stock_bajo';
    case GARANTIA_POR_VENCER = 'garantia_por_vencer';
    case DIFERENCIA_CONTEO = 'diferencia_conteo';
    case PRESTAMO_VENCIDO = 'prestamo_vencido';
    case SIN_MOVIMIENTO = 'sin_movimiento';

    public function label(): string
    {
        return match ($this) {
            self::STOCK_BAJO => 'Stock bajo el mínimo',
            self::GARANTIA_POR_VENCER => 'Garantía por vencer',
            self::DIFERENCIA_CONTEO => 'Diferencia en conteo físico',
            self::PRESTAMO_VENCIDO => 'Préstamo de herramienta vencido',
            self::SIN_MOVIMIENTO => 'Sin movimiento prolongado',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }
}
