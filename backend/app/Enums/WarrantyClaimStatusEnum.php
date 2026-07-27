<?php

namespace App\Enums;

enum WarrantyClaimStatusEnum: string
{
    case EN_PROCESO = 'en_proceso';
    case REEMPLAZADO = 'reemplazado';
    case REPARADO = 'reparado';
    case RECHAZADO = 'rechazado';

    public function label(): string
    {
        return match ($this) {
            self::EN_PROCESO => 'En proceso',
            self::REEMPLAZADO => 'Reemplazado',
            self::REPARADO => 'Reparado',
            self::RECHAZADO => 'Rechazado',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }
}
