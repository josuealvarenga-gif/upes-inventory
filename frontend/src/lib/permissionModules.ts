import {
  AlertTriangle,
  BarChart3,
  Boxes,
  Briefcase,
  CalendarDays,
  ClipboardList,
  Database,
  Fingerprint,
  Gauge,
  Hammer,
  History,
  LayoutDashboard,
  Layers,
  MapPin,
  Package,
  Send,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Truck,
  Upload,
  Users as UsersIcon,
  UsersRound,
  Warehouse,
  Wrench,
} from 'lucide-react';
import type { PermissionAction, PermissionModule } from '@/types';

export interface ModuleDef {
  value: PermissionModule;
  label: string;
  icon: typeof LayoutDashboard;
  classes: string;
  group: string;
}

// Single source of truth for "every tab/module in the system" on the frontend,
// used by both the role matrix (/dashboard/permissions) and the per-user
// override editor (/dashboard/users/[id]) so they never drift apart. Mirrors
// the backend's ModuleEnum::group() grouping.
export const PERMISSION_MODULES: ModuleDef[] = [
  // Inventario
  { value: 'items', label: 'Artículos', icon: Boxes, classes: 'bg-orange-100 text-orange-600', group: 'Inventario' },
  { value: 'categories', label: 'Categorías', icon: Tags, classes: 'bg-teal-100 text-teal-600', group: 'Inventario' },
  { value: 'locations', label: 'Ubicaciones', icon: MapPin, classes: 'bg-rose-100 text-rose-600', group: 'Inventario' },
  { value: 'suppliers', label: 'Proveedores', icon: Truck, classes: 'bg-violet-100 text-violet-600', group: 'Inventario' },
  { value: 'movements', label: 'Movimientos', icon: Warehouse, classes: 'bg-lime-100 text-lime-700', group: 'Inventario' },
  { value: 'item_serials', label: 'Números de serie', icon: Fingerprint, classes: 'bg-sky-100 text-sky-600', group: 'Inventario' },
  { value: 'item_lots', label: 'Lotes', icon: Layers, classes: 'bg-emerald-100 text-emerald-600', group: 'Inventario' },
  { value: 'transfers', label: 'Transferencias', icon: ShoppingCart, classes: 'bg-amber-100 text-amber-600', group: 'Inventario' },
  { value: 'bulk_imports', label: 'Carga masiva', icon: Upload, classes: 'bg-blue-100 text-blue-600', group: 'Inventario' },

  // Operación
  { value: 'calendar', label: 'Calendario', icon: CalendarDays, classes: 'bg-purple-100 text-purple-600', group: 'Operación' },
  { value: 'work_orders', label: 'Órdenes de trabajo', icon: ClipboardList, classes: 'bg-indigo-100 text-indigo-600', group: 'Operación' },
  { value: 'tool_loans', label: 'Préstamo de herramientas', icon: Wrench, classes: 'bg-orange-100 text-orange-600', group: 'Operación' },
  { value: 'warranty_claims', label: 'Garantías (RMA)', icon: ShieldCheck, classes: 'bg-teal-100 text-teal-600', group: 'Operación' },
  { value: 'purchase_orders', label: 'Órdenes de compra', icon: Package, classes: 'bg-blue-100 text-blue-600', group: 'Operación' },
  { value: 'physical_counts', label: 'Conteos físicos', icon: Hammer, classes: 'bg-rose-100 text-rose-600', group: 'Operación' },
  { value: 'alerts', label: 'Alertas', icon: AlertTriangle, classes: 'bg-red-100 text-red-600', group: 'Operación' },
  { value: 'resource_requests', label: 'Solicitudes de salida', icon: Send, classes: 'bg-violet-100 text-violet-600', group: 'Operación' },

  // Organización
  { value: 'technicians', label: 'Técnicos', icon: UsersRound, classes: 'bg-sky-100 text-sky-600', group: 'Organización' },
  { value: 'crews', label: 'Cuadrillas', icon: UsersRound, classes: 'bg-lime-100 text-lime-700', group: 'Organización' },
  { value: 'vehicles', label: 'Vehículos', icon: Truck, classes: 'bg-amber-100 text-amber-600', group: 'Organización' },
  { value: 'projects', label: 'Proyectos', icon: Briefcase, classes: 'bg-emerald-100 text-emerald-600', group: 'Organización' },
  { value: 'clients', label: 'Clientes', icon: UsersIcon, classes: 'bg-indigo-100 text-indigo-600', group: 'Organización' },

  // Reportes y control
  { value: 'reports', label: 'Reportes', icon: BarChart3, classes: 'bg-rose-100 text-rose-600', group: 'Reportes y control' },
  { value: 'kpis', label: 'Indicadores (KPIs)', icon: Gauge, classes: 'bg-purple-100 text-purple-600', group: 'Reportes y control' },

  // Administración
  { value: 'dashboard', label: 'Resumen', icon: LayoutDashboard, classes: 'bg-sky-100 text-sky-600', group: 'Administración' },
  { value: 'users', label: 'Usuarios', icon: UsersIcon, classes: 'bg-indigo-100 text-indigo-600', group: 'Administración' },
  { value: 'database', label: 'Base de datos', icon: Database, classes: 'bg-emerald-100 text-emerald-600', group: 'Administración' },
  { value: 'permissions', label: 'Permisos', icon: ShieldCheck, classes: 'bg-amber-100 text-amber-600', group: 'Administración' },
  { value: 'audit', label: 'Auditoría', icon: History, classes: 'bg-gray-200 text-gray-600', group: 'Administración' },
];

export const PERMISSION_GROUP_ORDER = ['Inventario', 'Operación', 'Organización', 'Reportes y control', 'Administración'];

export const PERMISSION_ACTIONS: { value: PermissionAction; label: string; classes: string }[] = [
  { value: 'view', label: 'Ver', classes: 'border-blue-600 bg-blue-600' },
  { value: 'create', label: 'Crear', classes: 'border-green-600 bg-green-600' },
  { value: 'edit', label: 'Editar', classes: 'border-amber-500 bg-amber-500' },
  { value: 'delete', label: 'Eliminar', classes: 'border-red-600 bg-red-600' },
];
