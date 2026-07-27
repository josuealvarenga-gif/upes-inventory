<?php

namespace App\Enums;

enum TechnicianVisitTypeEnum: string
{
    case INSTALACION = 'instalacion';
    case REPARACION = 'reparacion';
    case MANTENIMIENTO = 'mantenimiento';
    case OTRO = 'otro';

    public function label(): string
    {
        return match ($this) {
            self::INSTALACION => 'Instalación',
            self::REPARACION => 'Reparación',
            self::MANTENIMIENTO => 'Mantenimiento',
            self::OTRO => 'Otro',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }

    public static function fromFreeText(?string $text): self
    {
        $normalized = mb_strtolower((string) $text);

        return match (true) {
            str_contains($normalized, 'instal') => self::INSTALACION,
            str_contains($normalized, 'repar') => self::REPARACION,
            str_contains($normalized, 'manten') => self::MANTENIMIENTO,
            default => self::OTRO,
        };
    }
}
