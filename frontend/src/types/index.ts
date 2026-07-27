import type { Attachment } from '@/lib/api/attachments';

export type Role = 'super_admin' | 'admin' | 'editor' | 'bodeguero' | 'viewer';

export type OperationalRole = 'tecnico' | 'miembro_cuadrilla' | 'conductor' | 'bodeguero';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  profile_photo_url?: string | null;
  role: Role;
  role_label: string;
  operational_role: OperationalRole | null;
  operational_role_label: string | null;
  crew_id?: string | null;
  technician_id?: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type PermissionModule =
  | 'items'
  | 'categories'
  | 'locations'
  | 'suppliers'
  | 'movements'
  | 'users'
  | 'dashboard'
  | 'bulk_imports'
  | 'resource_requests'
  | 'calendar'
  | 'item_serials'
  | 'item_lots'
  | 'transfers'
  | 'work_orders'
  | 'tool_loans'
  | 'warranty_claims'
  | 'purchase_orders'
  | 'physical_counts'
  | 'alerts'
  | 'reports'
  | 'kpis'
  | 'technicians'
  | 'crews'
  | 'vehicles'
  | 'projects'
  | 'clients'
  | 'database'
  | 'permissions'
  | 'audit';

export type PermissionAction = 'view' | 'create' | 'edit' | 'delete';

export type PermissionMatrix = Record<PermissionModule, Record<PermissionAction, boolean>>;

export interface AuthResponse {
  user: User;
  permissions: PermissionMatrix;
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  parent_id: string | null;
  parent?: { id: string; name: string } | null;
  items_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Location {
  id: string;
  name: string;
  description: string | null;
  type: string | null;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
  updated_at: string;
}

export type ProductType = 'equipo' | 'material' | 'herramienta' | 'consumible';

export interface Item {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  brand: string | null;
  model: string | null;
  description: string | null;
  image_path: string | null;
  type: ProductType | null;
  type_label: string | null;
  unit: string;
  purchase_unit: string | null;
  purchase_to_base_factor: number;
  quantity: number;
  min_stock: number;
  max_stock: number | null;
  reorder_point: number | null;
  unit_price: number;
  total_value: number;
  warranty_months: number | null;
  estimated_lifetime_months: number | null;
  bin_location: string | null;
  is_low_stock: boolean;
  needs_reorder: boolean;
  is_active: boolean;
  category: Category | null;
  location: Location | null;
  supplier: Supplier | null;
  category_id: string;
  location_id: string;
  supplier_id: string | null;
  created_at: string;
  updated_at: string;
}

export type MovementType = 'in' | 'out' | 'adjustment';

export type MovementSubtype =
  | 'compra' | 'donacion' | 'devolucion' | 'ajuste_positivo' | 'produccion_interna'
  | 'instalacion' | 'reparacion' | 'garantia' | 'prestamo' | 'consumo_interno' | 'baja' | 'perdida' | 'venta';

export interface StockMovement {
  id: string;
  type: MovementType;
  type_label: string;
  subtype: MovementSubtype | null;
  subtype_label: string | null;
  quantity: number;
  previous_quantity: number;
  new_quantity: number;
  note: string | null;
  invoice_number: string | null;
  purchase_order_number: string | null;
  item: Item | null;
  user: User | null;
  supplier: Supplier | null;
  lot: { id: string; lot_code: string } | null;
  serial: { id: string; serial_number: string } | null;
  holder: { id: string; holder_type: HolderType; name: string } | null;
  technician: { id: string; name: string } | null;
  crew: { id: string; name: string } | null;
  vehicle: { id: string; plate: string } | null;
  project: { id: string; name: string } | null;
  work_order: { id: string; number: string } | null;
  client: { id: string; name: string } | null;
  created_at: string;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
  links: Record<string, string | null>;
}

export interface DashboardSummary {
  total_items: number;
  total_categories: number;
  total_locations: number;
  total_suppliers: number;
  low_stock_count: number;
  inventory_value: number;
  recent_movements: StockMovement[];
  active_alerts_count?: number;
  pending_purchase_orders_count?: number;
  warranties_expiring_count?: number;
  pending_count_differences?: number;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

// ---- ISP operations: organizational entities ----

export interface Crew {
  id: string;
  name: string;
  description: string | null;
  technicians_count?: number;
  created_at: string;
}

export interface Client {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  created_at: string;
}

export interface Project {
  id: string;
  name: string;
  client_id: string | null;
  client?: Client | null;
  zone: string | null;
  start_date: string | null;
  status: string;
  holder_id?: string;
  created_at: string;
}

export interface Technician {
  id: string;
  user_id: string | null;
  crew_id: string | null;
  crew?: Crew | null;
  name: string;
  phone: string | null;
  is_active: boolean;
  holder_id?: string;
  created_at: string;
}

export interface Vehicle {
  id: string;
  plate: string;
  brand: string | null;
  model: string | null;
  assigned_technician_id: string | null;
  assigned_technician?: Technician | null;
  is_active: boolean;
  holder_id?: string;
  created_at: string;
}

export type WorkOrderStatus = 'pendiente' | 'en_proceso' | 'completada' | 'cancelada';

export interface WorkOrder {
  id: string;
  number: string;
  client_id: string | null;
  client?: Client | null;
  address: string | null;
  service_type: string | null;
  status: WorkOrderStatus;
  status_label?: string;
  scheduled_date: string | null;
  created_at: string;
}

// ---- ISP operations: holders, serials, lots, transfers ----

export type HolderType = 'bodega_central' | 'bodega_regional' | 'vehiculo' | 'tecnico' | 'proyecto';

export interface InventoryHolder {
  id: string;
  holder_type: HolderType;
  holder_type_label: string;
  name: string;
  location_id: string | null;
  vehicle_id: string | null;
  technician_id: string | null;
  project_id: string | null;
  serials_count?: number;
  lots_count?: number;
}

export type SerialStatus = 'en_bodega' | 'asignado' | 'instalado' | 'en_reparacion' | 'baja';

export interface ItemSerial {
  id: string;
  serial_number: string;
  status: SerialStatus;
  status_label: string;
  purchase_date: string | null;
  warranty_expires_at: string | null;
  bin_location: string | null;
  installation_address: string | null;
  item: Item | null;
  item_id: string;
  supplier: Supplier | null;
  client: { id: string; name: string } | null;
  technician: { id: string; name: string } | null;
  current_holder: { id: string; holder_type: HolderType; name: string } | null;
  created_at: string;
}

export interface ItemLot {
  id: string;
  lot_code: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  received_at: string | null;
  expires_at: string | null;
  bin_location: string | null;
  item: Item | null;
  item_id: string;
  supplier: Supplier | null;
  current_holder: { id: string; holder_type: HolderType; name: string } | null;
  created_at: string;
}

export type TransferStatus = 'pendiente' | 'completada';

export interface Transfer {
  id: string;
  status: TransferStatus;
  status_label: string;
  quantity: number | null;
  item: Item | null;
  from_holder: { id: string; holder_type: HolderType; name: string } | null;
  to_holder: { id: string; holder_type: HolderType; name: string } | null;
  serial: { id: string; serial_number: string } | null;
  lot: { id: string; lot_code: string } | null;
  user: User | null;
  transferred_at: string;
}

// ---- Purchase orders, physical counts, alerts, warranty, tool loans ----

export type PurchaseOrderStatus = 'borrador' | 'enviada' | 'recibida_parcial' | 'recibida_completa' | 'cancelada';

export interface PurchaseOrderItem {
  id: string;
  item_id: string;
  item?: Item | null;
  quantity_ordered: number;
  quantity_received: number;
  unit_price: number;
}

export interface PurchaseOrder {
  id: string;
  number: string;
  supplier_id: string;
  supplier?: Supplier | null;
  status: PurchaseOrderStatus;
  status_label?: string;
  ordered_at: string | null;
  expected_at: string | null;
  items?: PurchaseOrderItem[];
  created_at: string;
}

export type PhysicalCountStatus = 'en_proceso' | 'completado';

export interface PhysicalCountItem {
  id: string;
  item_id: string;
  item?: Item | null;
  serial_id: string | null;
  lot_id: string | null;
  expected_quantity: number;
  counted_quantity: number;
}

export interface PhysicalCount {
  id: string;
  code: string;
  count_type: string;
  status: PhysicalCountStatus;
  holder_id: string | null;
  items?: PhysicalCountItem[];
  started_at: string;
  completed_at: string | null;
}

export type AlertType = 'stock_bajo' | 'garantia_por_vencer' | 'diferencia_conteo' | 'prestamo_vencido' | 'sin_movimiento';

export interface Alert {
  id: string;
  type: AlertType;
  type_label?: string;
  message: string;
  item_id: string | null;
  serial_id: string | null;
  project_id: string | null;
  is_read: boolean;
  created_at: string;
}

export type WarrantyClaimStatus = 'en_proceso' | 'reemplazado' | 'reparado' | 'rechazado';

export interface WarrantyClaim {
  id: string;
  item_serial_id: string;
  reported_at: string;
  supplier_id: string | null;
  status: WarrantyClaimStatus;
  replacement_serial_id: string | null;
  notes: string | null;
  created_at: string;
}

export type ToolLoanStatus = 'prestado' | 'devuelto' | 'vencido';

export interface ToolLoan {
  id: string;
  item_id: string;
  item?: Item | null;
  serial_id: string | null;
  technician_id: string;
  technician?: Technician | null;
  loaned_at: string;
  expected_return_at: string;
  returned_at: string | null;
  status: ToolLoanStatus;
  status_label?: string;
  is_overdue?: boolean;
}

export type AuditModule =
  | 'item'
  | 'item_serial'
  | 'item_lot'
  | 'stock_movement'
  | 'transfer'
  | 'user'
  | 'purchase_order'
  | 'physical_count'
  | 'supplier'
  | 'client'
  | 'role_permission'
  | 'attachment'
  | 'work_order';

export type AuditAction = 'created' | 'updated' | 'deleted';

export interface AuditLog {
  id: string;
  action: AuditAction;
  auditable_type: AuditModule | string;
  auditable_id: string;
  user: { id: string; name: string; email: string } | null;
  ip_address: string | null;
  created_at: string;
  changed_fields: string[];
}

export interface AuditLogDiffEntry {
  field: string;
  before: unknown;
  after: unknown;
}

export interface AuditLogDetail extends AuditLog {
  diff: AuditLogDiffEntry[];
}

export interface PurchaseRecommendation {
  item_id: string;
  sku: string;
  name: string;
  quantity: number;
  min_stock: number;
  max_stock: number | null;
  reorder_point: number | null;
  suggested_quantity: number;
  supplier_id: string | null;
  supplier_name: string | null;
}

// ---- Calendar & technician visits ----

export type CalendarEventType =
  | 'entrada_proveedor'
  | 'salida_inventario'
  | 'transferencia'
  | 'visita_tecnico'
  | 'devolucion';

export type CalendarEventColor = 'green' | 'orange' | 'blue' | 'purple' | 'gray';

export interface CalendarEventReference {
  module: 'stock_movement' | 'transfer' | 'technician_visit';
  id: string;
}

export interface CalendarEntradaProveedorDetail {
  item: string | null;
  quantity: number | null;
  supplier: string | null;
  unit_price: number | null;
  subtype_label: string | null;
  invoice_number: string | null;
  note: string | null;
}

export interface CalendarSalidaInventarioDetail {
  item: string | null;
  quantity: number | null;
  crew: string | null;
  technician: string | null;
  project: string | null;
  client: string | null;
  subtype_label: string | null;
  note: string | null;
}

export interface CalendarTransferenciaDetail {
  item: string | null;
  quantity: number | null;
  from_holder: string | null;
  to_holder: string | null;
  status_label: string | null;
}

export type TechnicianVisitStatus = 'programada' | 'completada' | 'pendiente' | 'cancelada';

export interface CalendarVisitaTecnicoDetail {
  technician: string | null;
  client: string | null;
  address: string | null;
  status: TechnicianVisitStatus;
  status_label: string;
  visit_type_label: string | null;
  notes: string | null;
  work_order_number: string | null;
}

export interface CalendarDevolucionDetail {
  item: string | null;
  quantity: number | null;
  source: string | null;
  note: string | null;
}

export type CalendarEventDetail =
  | CalendarEntradaProveedorDetail
  | CalendarSalidaInventarioDetail
  | CalendarTransferenciaDetail
  | CalendarVisitaTecnicoDetail
  | CalendarDevolucionDetail;

export interface CalendarEvent {
  id: string;
  type: CalendarEventType;
  date: string;
  title: string;
  color: CalendarEventColor;
  reference: CalendarEventReference;
  detail: CalendarEventDetail;
}

export type VisitType = 'instalacion' | 'reparacion' | 'mantenimiento' | 'otro';

export interface TechnicianVisit {
  id: string;
  technician_id: string | null;
  technician: { id: string; name: string } | null;
  client_id: string | null;
  client: { id: string; name: string } | null;
  work_order_id: string | null;
  work_order: { id: string; number: string } | null;
  address: string | null;
  visit_type: VisitType;
  visit_type_label: string;
  scheduled_at: string;
  status: TechnicianVisitStatus;
  status_label: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

// ---- Bulk import ----

export type BulkImportType = 'items' | 'item_serials' | 'item_lots';
export type BulkImportSource = 'excel' | 'manual';
export type BulkImportStatus = 'pending' | 'processing' | 'completed' | 'completed_with_errors' | 'failed';

export interface BulkImportColumn {
  key: string;
  label: string;
  required: boolean;
  hint: string;
}

export interface BulkImportRowResult {
  row: number;
  data: Record<string, unknown>;
  errors: string[];
}

export interface BulkImportPreviewResult {
  bulk_import_id: string;
  total: number;
  valid_count: number;
  invalid_count: number;
  rows: BulkImportRowResult[];
}

export interface BulkImportManualResult {
  bulk_import_id: string;
  total: number;
  success_count: number;
  error_count: number;
  rows: BulkImportRowResult[];
}

export interface BulkImport {
  id: string;
  type: BulkImportType;
  type_label: string;
  source: BulkImportSource;
  source_label: string;
  original_filename: string | null;
  status: BulkImportStatus;
  status_label: string;
  total_rows: number;
  success_rows: number;
  error_rows: number;
  has_error_file: boolean;
  user: { id: string | null; name: string | null };
  created_at: string;
  updated_at: string;
}

// ---- Resource requests ----

export type ResourceRequestStatus = 'pendiente' | 'aprobada' | 'denegada';

export interface ResourceRequestItemLine {
  id: string;
  item_id: string;
  item_name: string | null;
  item_sku: string | null;
  quantity: number;
}

export interface ResourceRequest {
  id: string;
  reason: string;
  status: ResourceRequestStatus;
  status_label: string;
  admin_comment: string | null;
  responded_at: string | null;
  user: {
    id: string | null;
    name: string | null;
    email: string | null;
    phone: string | null;
    profile_photo_url?: string | null;
    role: Role | null;
    role_label: string | null;
  };
  responder: { id: string; name: string } | null;
  items: ResourceRequestItemLine[];
  attachments?: Attachment[];
  created_at: string;
  updated_at: string;
}


// ---- Notifications ----

export type NotificationType =
  | 'resource_request_created'
  | 'resource_request_approved'
  | 'resource_request_denied'
  | 'bulk_import_completed';

export interface AppNotification {
  id: string;
  type: NotificationType;
  type_label: string;
  message: string;
  reference_type: string | null;
  reference_id: string | null;
  is_read: boolean;
  created_at: string;
}
