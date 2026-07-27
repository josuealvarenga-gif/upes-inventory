<?php

namespace App\Enums;

enum ModuleEnum: string
{
    case ITEMS = 'items';
    case CATEGORIES = 'categories';
    case LOCATIONS = 'locations';
    case SUPPLIERS = 'suppliers';
    case MOVEMENTS = 'movements';
    case USERS = 'users';
    case DASHBOARD = 'dashboard';
    case BULK_IMPORTS = 'bulk_imports';
    case RESOURCE_REQUESTS = 'resource_requests';

    // ISP inventory operations — previously gated only by fixed roles; now also
    // recorded in the permission catalog so the sidebar/matrix can show and
    // control them like every other module. Write-side fixed-role gates
    // (role:admin,editor,bodeguero / role:admin) are left untouched; only the
    // "view" action is newly enforced through the granular permission table.
    case CALENDAR = 'calendar';
    case ITEM_SERIALS = 'item_serials';
    case ITEM_LOTS = 'item_lots';
    case TRANSFERS = 'transfers';
    case WORK_ORDERS = 'work_orders';
    case TOOL_LOANS = 'tool_loans';
    case WARRANTY_CLAIMS = 'warranty_claims';
    case PURCHASE_ORDERS = 'purchase_orders';
    case PHYSICAL_COUNTS = 'physical_counts';
    case ALERTS = 'alerts';
    case REPORTS = 'reports';
    case KPIS = 'kpis';
    case TECHNICIANS = 'technicians';
    case CREWS = 'crews';
    case VEHICLES = 'vehicles';
    case PROJECTS = 'projects';
    case CLIENTS = 'clients';

    // Sensitive admin-only sections. Access stays hard-locked to role===admin
    // (unchanged) so an admin can never be locked out; these entries exist in
    // the catalog purely so they appear in the permissions matrix for visibility.
    case DATABASE = 'database';
    case PERMISSIONS = 'permissions';
    case AUDIT = 'audit';

    public function label(): string
    {
        return match ($this) {
            self::ITEMS => 'Artículos',
            self::CATEGORIES => 'Categorías',
            self::LOCATIONS => 'Ubicaciones',
            self::SUPPLIERS => 'Proveedores',
            self::MOVEMENTS => 'Movimientos',
            self::USERS => 'Usuarios',
            self::DASHBOARD => 'Resumen',
            self::BULK_IMPORTS => 'Carga masiva',
            self::RESOURCE_REQUESTS => 'Solicitudes de salida',
            self::CALENDAR => 'Calendario',
            self::ITEM_SERIALS => 'Números de serie',
            self::ITEM_LOTS => 'Lotes',
            self::TRANSFERS => 'Transferencias',
            self::WORK_ORDERS => 'Órdenes de trabajo',
            self::TOOL_LOANS => 'Préstamo de herramientas',
            self::WARRANTY_CLAIMS => 'Garantías (RMA)',
            self::PURCHASE_ORDERS => 'Órdenes de compra',
            self::PHYSICAL_COUNTS => 'Conteos físicos',
            self::ALERTS => 'Alertas',
            self::REPORTS => 'Reportes',
            self::KPIS => 'Indicadores (KPIs)',
            self::TECHNICIANS => 'Técnicos',
            self::CREWS => 'Cuadrillas',
            self::VEHICLES => 'Vehículos',
            self::PROJECTS => 'Proyectos',
            self::CLIENTS => 'Clientes',
            self::DATABASE => 'Base de datos',
            self::PERMISSIONS => 'Permisos',
            self::AUDIT => 'Auditoría',
        };
    }

    /**
     * Grouping used purely for the permissions matrix UI, so ~29 modules don't
     * render as one flat wall of checkboxes.
     */
    public function group(): string
    {
        return match ($this) {
            self::ITEMS, self::CATEGORIES, self::LOCATIONS, self::SUPPLIERS, self::MOVEMENTS,
            self::ITEM_SERIALS, self::ITEM_LOTS, self::TRANSFERS, self::BULK_IMPORTS => 'Inventario',

            self::CALENDAR, self::WORK_ORDERS, self::TOOL_LOANS, self::WARRANTY_CLAIMS,
            self::PURCHASE_ORDERS, self::PHYSICAL_COUNTS, self::ALERTS, self::RESOURCE_REQUESTS => 'Operación',

            self::TECHNICIANS, self::CREWS, self::VEHICLES, self::PROJECTS, self::CLIENTS => 'Organización',

            self::REPORTS, self::KPIS => 'Reportes y control',

            self::DASHBOARD, self::USERS, self::DATABASE, self::PERMISSIONS, self::AUDIT => 'Administración',
        };
    }

    public static function values(): array
    {
        return array_map(fn (self $module) => $module->value, self::cases());
    }
}
