<?php

namespace App\Enums;

enum PermissionActionEnum: string
{
    case VIEW = 'view';
    case CREATE = 'create';
    case EDIT = 'edit';
    case DELETE = 'delete';

    public function label(): string
    {
        return match ($this) {
            self::VIEW => 'Ver',
            self::CREATE => 'Crear',
            self::EDIT => 'Editar',
            self::DELETE => 'Eliminar',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $action) => $action->value, self::cases());
    }
}
