<?php

namespace App\Enums;

enum HolderTypeEnum: string
{
    case BODEGA_CENTRAL = 'bodega_central';
    case BODEGA_REGIONAL = 'bodega_regional';
    case VEHICULO = 'vehiculo';
    case TECNICO = 'tecnico';
    case PROYECTO = 'proyecto';

    public function label(): string
    {
        return match ($this) {
            self::BODEGA_CENTRAL => 'Bodega central',
            self::BODEGA_REGIONAL => 'Bodega regional',
            self::VEHICULO => 'Vehículo',
            self::TECNICO => 'Técnico',
            self::PROYECTO => 'Proyecto',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }
}
