<?php

namespace App\Enums;

enum MovementTypeEnum: string
{
    case IN = 'in';
    case OUT = 'out';
    case ADJUSTMENT = 'adjustment';

    public function label(): string
    {
        return match ($this) {
            self::IN => 'Entrada',
            self::OUT => 'Salida',
            self::ADJUSTMENT => 'Ajuste',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }
}
