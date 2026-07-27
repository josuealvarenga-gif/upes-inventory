<?php

namespace App\Enums;

/**
 * Sub-rol operativo: independent of the permission role (RoleEnum). Marks a
 * user as the person behind a Technician record, which is the shared bridge
 * table that Crews (crew_id) and Vehicles (assigned_technician_id) already
 * key off of — so linking a user here makes them selectable everywhere those
 * modules pick a technician, without duplicating name/phone anywhere.
 */
enum OperationalRoleEnum: string
{
    case TECNICO = 'tecnico';
    case MIEMBRO_CUADRILLA = 'miembro_cuadrilla';
    case CONDUCTOR = 'conductor';
    case BODEGUERO = 'bodeguero';

    public function label(): string
    {
        return match ($this) {
            self::TECNICO => 'Técnico',
            self::MIEMBRO_CUADRILLA => 'Miembro de cuadrilla',
            self::CONDUCTOR => 'Conductor',
            self::BODEGUERO => 'Bodeguero',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $role) => $role->value, self::cases());
    }

    /**
     * Roles that require a linked technicians row (technicians is the generic
     * "operational person" entity crews/vehicles already point to). Bodeguero
     * has no specialized module of its own, so it carries no linking side effect.
     */
    public static function technicianLinkedValues(): array
    {
        return [self::TECNICO->value, self::MIEMBRO_CUADRILLA->value, self::CONDUCTOR->value];
    }
}
