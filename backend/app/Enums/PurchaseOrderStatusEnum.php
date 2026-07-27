<?php

namespace App\Enums;

enum PurchaseOrderStatusEnum: string
{
    case BORRADOR = 'borrador';
    case ENVIADA = 'enviada';
    case RECIBIDA_PARCIAL = 'recibida_parcial';
    case RECIBIDA_COMPLETA = 'recibida_completa';
    case CANCELADA = 'cancelada';

    public function label(): string
    {
        return match ($this) {
            self::BORRADOR => 'Borrador',
            self::ENVIADA => 'Enviada',
            self::RECIBIDA_PARCIAL => 'Recibida parcial',
            self::RECIBIDA_COMPLETA => 'Recibida completa',
            self::CANCELADA => 'Cancelada',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }
}
