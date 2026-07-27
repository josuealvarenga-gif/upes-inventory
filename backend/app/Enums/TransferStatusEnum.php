<?php

namespace App\Enums;

enum TransferStatusEnum: string
{
    case PENDIENTE = 'pendiente';
    case COMPLETADA = 'completada';

    public function label(): string
    {
        return match ($this) {
            self::PENDIENTE => 'Pendiente',
            self::COMPLETADA => 'Completada',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }
}
