<?php

namespace App\Enums;

enum NotificationTypeEnum: string
{
    case RESOURCE_REQUEST_CREATED = 'resource_request_created';
    case RESOURCE_REQUEST_APPROVED = 'resource_request_approved';
    case RESOURCE_REQUEST_DENIED = 'resource_request_denied';
    case BULK_IMPORT_COMPLETED = 'bulk_import_completed';

    public function label(): string
    {
        return match ($this) {
            self::RESOURCE_REQUEST_CREATED => 'Nueva solicitud de salida',
            self::RESOURCE_REQUEST_APPROVED => 'Solicitud aprobada',
            self::RESOURCE_REQUEST_DENIED => 'Solicitud denegada',
            self::BULK_IMPORT_COMPLETED => 'Carga masiva completada',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $type) => $type->value, self::cases());
    }
}
