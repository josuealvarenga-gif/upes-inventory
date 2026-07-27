<?php

namespace App\Enums;

enum MovementSubtypeEnum: string
{
    // Entradas
    case COMPRA = 'compra';
    case DONACION = 'donacion';
    case DEVOLUCION = 'devolucion';
    case AJUSTE_POSITIVO = 'ajuste_positivo';
    case PRODUCCION_INTERNA = 'produccion_interna';

    // Salidas
    case INSTALACION = 'instalacion';
    case REPARACION = 'reparacion';
    case GARANTIA = 'garantia';
    case PRESTAMO = 'prestamo';
    case CONSUMO_INTERNO = 'consumo_interno';
    case BAJA = 'baja';
    case PERDIDA = 'perdida';
    case VENTA = 'venta';

    public function label(): string
    {
        return match ($this) {
            self::COMPRA => 'Compra',
            self::DONACION => 'Donación',
            self::DEVOLUCION => 'Devolución',
            self::AJUSTE_POSITIVO => 'Ajuste positivo',
            self::PRODUCCION_INTERNA => 'Producción interna',
            self::INSTALACION => 'Instalación',
            self::REPARACION => 'Reparación',
            self::GARANTIA => 'Garantía',
            self::PRESTAMO => 'Préstamo',
            self::CONSUMO_INTERNO => 'Consumo interno',
            self::BAJA => 'Baja',
            self::PERDIDA => 'Pérdida',
            self::VENTA => 'Venta',
        };
    }

    public static function entryValues(): array
    {
        return [self::COMPRA->value, self::DONACION->value, self::DEVOLUCION->value, self::AJUSTE_POSITIVO->value, self::PRODUCCION_INTERNA->value];
    }

    public static function exitValues(): array
    {
        return [
            self::INSTALACION->value, self::REPARACION->value, self::GARANTIA->value, self::PRESTAMO->value,
            self::CONSUMO_INTERNO->value, self::BAJA->value, self::PERDIDA->value, self::VENTA->value,
        ];
    }

    public static function values(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }
}
