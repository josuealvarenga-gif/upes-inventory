<?php

namespace App\Enums;

enum PhysicalCountStatusEnum: string
{
    case EN_PROCESO = 'en_proceso';
    case COMPLETADO = 'completado';

    public function label(): string
    {
        return match ($this) {
            self::EN_PROCESO => 'En proceso',
            self::COMPLETADO => 'Completado',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }
}
