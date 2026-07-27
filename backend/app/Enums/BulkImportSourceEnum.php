<?php

namespace App\Enums;

enum BulkImportSourceEnum: string
{
    case EXCEL = 'excel';
    case MANUAL = 'manual';

    public function label(): string
    {
        return match ($this) {
            self::EXCEL => 'Excel',
            self::MANUAL => 'Manual',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $source) => $source->value, self::cases());
    }
}
