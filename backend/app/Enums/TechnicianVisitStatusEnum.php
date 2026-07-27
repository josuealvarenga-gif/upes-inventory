<?php

namespace App\Enums;

enum TechnicianVisitStatusEnum: string
{
    case PROGRAMADA = 'programada';
    case COMPLETADA = 'completada';
    case PENDIENTE = 'pendiente';
    case CANCELADA = 'cancelada';

    public function label(): string
    {
        return match ($this) {
            self::PROGRAMADA => 'Programada',
            self::COMPLETADA => 'Completada',
            self::PENDIENTE => 'Pendiente',
            self::CANCELADA => 'Cancelada',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }
}
