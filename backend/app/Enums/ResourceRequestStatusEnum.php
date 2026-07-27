<?php

namespace App\Enums;

enum ResourceRequestStatusEnum: string
{
    case PENDIENTE = 'pendiente';
    case APROBADA = 'aprobada';
    case DENEGADA = 'denegada';

    public function label(): string
    {
        return match ($this) {
            self::PENDIENTE => 'Pendiente',
            self::APROBADA => 'Aprobada',
            self::DENEGADA => 'Denegada',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }
}
