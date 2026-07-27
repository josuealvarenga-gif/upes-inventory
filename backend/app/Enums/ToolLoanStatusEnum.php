<?php

namespace App\Enums;

enum ToolLoanStatusEnum: string
{
    case PRESTADO = 'prestado';
    case DEVUELTO = 'devuelto';
    case VENCIDO = 'vencido';

    public function label(): string
    {
        return match ($this) {
            self::PRESTADO => 'Prestado',
            self::DEVUELTO => 'Devuelto',
            self::VENCIDO => 'Vencido',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $status) => $status->value, self::cases());
    }
}
