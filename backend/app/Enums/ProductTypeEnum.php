<?php

namespace App\Enums;

enum ProductTypeEnum: string
{
    case EQUIPO = 'equipo';
    case MATERIAL = 'material';
    case HERRAMIENTA = 'herramienta';
    case CONSUMIBLE = 'consumible';

    public function label(): string
    {
        return match ($this) {
            self::EQUIPO => 'Equipo',
            self::MATERIAL => 'Material',
            self::HERRAMIENTA => 'Herramienta',
            self::CONSUMIBLE => 'Consumible',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }
}
