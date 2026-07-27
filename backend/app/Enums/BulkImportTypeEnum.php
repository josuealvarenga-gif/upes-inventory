<?php

namespace App\Enums;

enum BulkImportTypeEnum: string
{
    case ITEMS = 'items';
    case ITEM_SERIALS = 'item_serials';
    case ITEM_LOTS = 'item_lots';

    public function label(): string
    {
        return match ($this) {
            self::ITEMS => 'Artículos',
            self::ITEM_SERIALS => 'Números de serie',
            self::ITEM_LOTS => 'Lotes',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }
}
