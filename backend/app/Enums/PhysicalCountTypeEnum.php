<?php

namespace App\Enums;

enum PhysicalCountTypeEnum: string
{
    case GENERAL = 'general';
    case PARCIAL = 'parcial';
    case CICLICO = 'ciclico';

    public function label(): string
    {
        return match ($this) {
            self::GENERAL => 'Conteo general',
            self::PARCIAL => 'Conteo parcial',
            self::CICLICO => 'Conteo cíclico',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }
}
