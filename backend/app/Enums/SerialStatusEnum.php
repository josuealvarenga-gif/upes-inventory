<?php

namespace App\Enums;

enum SerialStatusEnum: string
{
    case EN_BODEGA = 'en_bodega';
    case ASIGNADO = 'asignado';
    case INSTALADO = 'instalado';
    case EN_REPARACION = 'en_reparacion';
    case BAJA = 'baja';

    public function label(): string
    {
        return match ($this) {
            self::EN_BODEGA => 'En bodega',
            self::ASIGNADO => 'Asignado',
            self::INSTALADO => 'Instalado',
            self::EN_REPARACION => 'En reparación',
            self::BAJA => 'Baja',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }
}
