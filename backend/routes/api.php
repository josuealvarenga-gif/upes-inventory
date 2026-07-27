<?php

use App\Http\Controllers\Api\V1\AlertController;
use App\Http\Controllers\Api\V1\AttachmentController;
use App\Http\Controllers\Api\V1\AuditLogController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BulkImportController;
use App\Http\Controllers\Api\V1\CalendarController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\ClientController;
use App\Http\Controllers\Api\V1\CrewController;
use App\Http\Controllers\Api\V1\DailySummaryController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\DatabaseOverviewController;
use App\Http\Controllers\Api\V1\GlobalSearchController;
use App\Http\Controllers\Api\V1\InventoryHolderController;
use App\Http\Controllers\Api\V1\ItemController;
use App\Http\Controllers\Api\V1\ItemLotController;
use App\Http\Controllers\Api\V1\ItemSerialController;
use App\Http\Controllers\Api\V1\KpiController;
use App\Http\Controllers\Api\V1\LabelController;
use App\Http\Controllers\Api\V1\LocationController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\PhysicalCountController;
use App\Http\Controllers\Api\V1\ProjectController;
use App\Http\Controllers\Api\V1\PurchaseOrderController;
use App\Http\Controllers\Api\V1\PurchaseRecommendationController;
use App\Http\Controllers\Api\V1\ReportController;
use App\Http\Controllers\Api\V1\ResourceRequestController;
use App\Http\Controllers\Api\V1\RolePermissionController;
use App\Http\Controllers\Api\V1\StockMovementController;
use App\Http\Controllers\Api\V1\SupplierController;
use App\Http\Controllers\Api\V1\TechnicianController;
use App\Http\Controllers\Api\V1\TechnicianVisitController;
use App\Http\Controllers\Api\V1\ToolLoanController;
use App\Http\Controllers\Api\V1\TransferController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\UserPermissionController;
use App\Http\Controllers\Api\V1\VehicleController;
use App\Http\Controllers\Api\V1\WarrantyClaimController;
use App\Http\Controllers\Api\V1\WorkOrderController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // ---- Public authentication routes ----
    // No /register here by design — the only way a user is created is an
    // admin/super_admin via /users (Gestión de usuarios).
    Route::prefix('auth')->group(function () {
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/refresh', [AuthController::class, 'refresh']);
        Route::middleware('throttle:5,1')->group(function () {
            Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
            Route::post('/reset-password', [AuthController::class, 'resetPassword']);
        });
    });

    // ---- Protected routes ----
    Route::middleware('jwt.auth')->group(function () {

        Route::prefix('auth')->group(function () {
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/change-password', [AuthController::class, 'changePassword']);
        });

        Route::middleware('permission:dashboard,view')->group(function () {
            Route::get('/dashboard/summary', [DashboardController::class, 'summary']);
        });

        // Read access: gated by the role's "view" permission on each module.
        Route::middleware('permission:categories,view')->group(function () {
            Route::get('/categories', [CategoryController::class, 'index']);
            Route::get('/categories/{category}', [CategoryController::class, 'show']);
        });
        Route::middleware('permission:locations,view')->group(function () {
            Route::get('/locations', [LocationController::class, 'index']);
            Route::get('/locations/{location}', [LocationController::class, 'show']);
        });
        Route::middleware('permission:suppliers,view')->group(function () {
            Route::get('/suppliers', [SupplierController::class, 'index']);
            Route::get('/suppliers/{supplier}', [SupplierController::class, 'show']);
        });
        Route::middleware('permission:items,view')->group(function () {
            Route::get('/items', [ItemController::class, 'index']);
            Route::get('/items/{item}', [ItemController::class, 'show']);
        });
        Route::middleware('permission:movements,view')->group(function () {
            Route::get('/stock-movements', [StockMovementController::class, 'index']);
            Route::get('/items/{item}/kardex', [StockMovementController::class, 'kardex']);
        });

        // Write access: gated by the role's "create" / "edit" permission on each module.
        Route::middleware('permission:categories,create')->post('/categories', [CategoryController::class, 'store']);
        Route::middleware('permission:categories,edit')->put('/categories/{category}', [CategoryController::class, 'update']);
        Route::middleware('permission:locations,create')->post('/locations', [LocationController::class, 'store']);
        Route::middleware('permission:locations,edit')->put('/locations/{location}', [LocationController::class, 'update']);
        Route::middleware('permission:suppliers,create')->post('/suppliers', [SupplierController::class, 'store']);
        Route::middleware('permission:suppliers,edit')->put('/suppliers/{supplier}', [SupplierController::class, 'update']);
        Route::middleware('permission:items,create')->post('/items', [ItemController::class, 'store']);
        Route::middleware('permission:items,edit')->put('/items/{item}', [ItemController::class, 'update']);
        Route::middleware('permission:movements,create')->post('/stock-movements', [StockMovementController::class, 'store']);

        // Delete access: gated by the role's "delete" permission on each module.
        Route::middleware('permission:categories,delete')->delete('/categories/{category}', [CategoryController::class, 'destroy']);
        Route::middleware('permission:locations,delete')->delete('/locations/{location}', [LocationController::class, 'destroy']);
        Route::middleware('permission:suppliers,delete')->delete('/suppliers/{supplier}', [SupplierController::class, 'destroy']);
        Route::middleware('permission:items,delete')->delete('/items/{item}', [ItemController::class, 'destroy']);

        // User management: gated by the role's permission on the "users" module.
        Route::middleware('permission:users,view')->group(function () {
            Route::get('/users', [UserController::class, 'index']);
            Route::get('/users/{user}', [UserController::class, 'show']);
        });
        Route::middleware('permission:users,create')->post('/users', [UserController::class, 'store']);
        Route::middleware('permission:users,edit')->put('/users/{user}', [UserController::class, 'update']);
        Route::middleware('permission:users,delete')->delete('/users/{user}', [UserController::class, 'destroy']);

        // Per-user permission overrides: view/edit access mirrors the "users"
        // module gate itself (whoever can edit users can grant/revoke their
        // individual module access).
        Route::middleware('permission:users,view')->get('/users/{user}/permissions', [UserPermissionController::class, 'show']);
        Route::middleware('permission:users,edit')->put('/users/{user}/permissions', [UserPermissionController::class, 'update']);

        // Profile photo: no "users" permission gate — a user always manages
        // their own photo regardless of role; UserService enforces
        // self-or-admin inside the controller/service layer instead.
        Route::post('/users/{user}/photo', [UserController::class, 'updatePhoto']);
        Route::delete('/users/{user}/photo', [UserController::class, 'destroyPhoto']);

        // Permission configuration: fixed to the admin role (not the dynamic table), so
        // an admin can never lock every account out of managing permissions.
        Route::middleware('role:admin')->group(function () {
            Route::get('/roles/{role}/permissions', [RolePermissionController::class, 'show']);
            Route::put('/roles/{role}/permissions', [RolePermissionController::class, 'update']);
        });

        // Audit trail: sensitive, admin only (hard role gate, unchanged — kept as a
        // backstop so this can never be opened to another role by editing the
        // matrix). Also layered with the "audit" permission purely so it's
        // recorded in the catalog and shows correctly in the permissions matrix.
        // "modules" and "export" must be declared before the {auditLog} wildcard
        // so they aren't swallowed as an id.
        Route::middleware(['role:admin', 'permission:audit,view'])->group(function () {
            Route::get('/audit-logs/modules', [AuditLogController::class, 'modules']);
            Route::get('/audit-logs/export', [AuditLogController::class, 'export']);
            Route::get('/audit-logs', [AuditLogController::class, 'index']);
            Route::get('/audit-logs/{auditLog}', [AuditLogController::class, 'show']);
        });

        // Cross-table database overview: fixed to the admin role (unchanged
        // backstop), since it exposes every table including user records. Also
        // layered with the "database" permission so it appears in the matrix.
        Route::middleware(['role:admin', 'permission:database,view'])->group(function () {
            Route::get('/admin/database-overview', [DatabaseOverviewController::class, 'index']);
            Route::get('/admin/database-overview/export', [DatabaseOverviewController::class, 'export']);
        });

        // ---- ISP inventory operations (serials, lots, holders, transfers) ----
        // Write/create stays fixed to admin+editor+bodeguero, delete admin only
        // (unchanged). "view" now also flows through the granular permission
        // table so the sidebar/matrix can show and hide these like any other
        // module; inventory-holders itself has no dedicated sidebar tab, so it
        // stays open to any authenticated role as before.
        Route::get('/inventory-holders', [InventoryHolderController::class, 'index']);
        Route::get('/inventory-holders/{holder}', [InventoryHolderController::class, 'show']);

        Route::middleware('permission:item_serials,view')->group(function () {
            Route::get('/item-serials', [ItemSerialController::class, 'index']);
            Route::get('/item-serials/{itemSerial}', [ItemSerialController::class, 'show']);
            Route::get('/item-serials/{itemSerial}/traceability', [ItemSerialController::class, 'traceability']);
        });

        Route::middleware('permission:item_lots,view')->group(function () {
            Route::get('/item-lots', [ItemLotController::class, 'index']);
            Route::get('/item-lots/{itemLot}', [ItemLotController::class, 'show']);
        });

        Route::middleware('permission:transfers,view')->get('/transfers', [TransferController::class, 'index']);

        Route::middleware('role:admin,editor,bodeguero')->group(function () {
            Route::post('/item-serials', [ItemSerialController::class, 'store']);
            Route::put('/item-serials/{itemSerial}', [ItemSerialController::class, 'update']);
            Route::post('/item-lots', [ItemLotController::class, 'store']);
            Route::put('/item-lots/{itemLot}', [ItemLotController::class, 'update']);
            Route::post('/transfers', [TransferController::class, 'store']);
        });

        // ---- Alerts & purchase recommendations ----
        Route::middleware('permission:alerts,view')->group(function () {
            Route::get('/alerts', [AlertController::class, 'index']);
            Route::get('/alerts/unread-count', [AlertController::class, 'unreadCount']);
        });
        Route::put('/alerts/{alert}/read', [AlertController::class, 'markAsRead']);
        Route::get('/purchase-recommendations', [PurchaseRecommendationController::class, 'index']);

        // ---- Organizational entities (crews, clients, technicians, vehicles, projects, work orders) ----
        Route::middleware('permission:crews,view')->group(function () {
            Route::get('/crews', [CrewController::class, 'index']);
            Route::get('/crews/{crew}', [CrewController::class, 'show']);
        });
        Route::middleware('permission:clients,view')->group(function () {
            Route::get('/clients', [ClientController::class, 'index']);
            Route::get('/clients/{client}', [ClientController::class, 'show']);
        });
        Route::middleware('permission:technicians,view')->group(function () {
            Route::get('/technicians', [TechnicianController::class, 'index']);
            Route::get('/technicians/{technician}', [TechnicianController::class, 'show']);
        });
        Route::middleware('permission:vehicles,view')->group(function () {
            Route::get('/vehicles', [VehicleController::class, 'index']);
            Route::get('/vehicles/{vehicle}', [VehicleController::class, 'show']);
        });
        Route::middleware('permission:projects,view')->group(function () {
            Route::get('/projects', [ProjectController::class, 'index']);
            Route::get('/projects/{project}', [ProjectController::class, 'show']);
        });
        Route::middleware('permission:work_orders,view')->group(function () {
            Route::get('/work-orders', [WorkOrderController::class, 'index']);
            Route::get('/work-orders/{workOrder}', [WorkOrderController::class, 'show']);
        });

        Route::middleware('role:admin,editor,bodeguero')->group(function () {
            Route::post('/crews', [CrewController::class, 'store']);
            Route::put('/crews/{crew}', [CrewController::class, 'update']);
            Route::post('/clients', [ClientController::class, 'store']);
            Route::put('/clients/{client}', [ClientController::class, 'update']);
            Route::post('/technicians', [TechnicianController::class, 'store']);
            Route::put('/technicians/{technician}', [TechnicianController::class, 'update']);
            Route::post('/vehicles', [VehicleController::class, 'store']);
            Route::put('/vehicles/{vehicle}', [VehicleController::class, 'update']);
            Route::post('/projects', [ProjectController::class, 'store']);
            Route::put('/projects/{project}', [ProjectController::class, 'update']);
            Route::post('/work-orders', [WorkOrderController::class, 'store']);
            Route::put('/work-orders/{workOrder}', [WorkOrderController::class, 'update']);
            Route::post('/work-orders/{workOrder}/close', [WorkOrderController::class, 'close']);
        });

        Route::middleware('role:admin')->group(function () {
            Route::delete('/crews/{crew}', [CrewController::class, 'destroy']);
            Route::delete('/clients/{client}', [ClientController::class, 'destroy']);
            Route::delete('/technicians/{technician}', [TechnicianController::class, 'destroy']);
            Route::delete('/vehicles/{vehicle}', [VehicleController::class, 'destroy']);
            Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);
            Route::delete('/work-orders/{workOrder}', [WorkOrderController::class, 'destroy']);
        });

        // ---- Purchase orders, physical counts, warranty claims, tool loans ----
        Route::middleware('permission:purchase_orders,view')->group(function () {
            Route::get('/purchase-orders', [PurchaseOrderController::class, 'index']);
            Route::get('/purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'show']);
        });
        Route::middleware('permission:physical_counts,view')->group(function () {
            Route::get('/physical-counts', [PhysicalCountController::class, 'index']);
            Route::get('/physical-counts/{physicalCount}', [PhysicalCountController::class, 'show']);
        });
        Route::middleware('permission:warranty_claims,view')->group(function () {
            Route::get('/warranty-claims', [WarrantyClaimController::class, 'index']);
            Route::get('/warranty-claims/{warrantyClaim}', [WarrantyClaimController::class, 'show']);
        });
        Route::middleware('permission:tool_loans,view')->group(function () {
            Route::get('/tool-loans', [ToolLoanController::class, 'index']);
            Route::get('/tool-loans/{toolLoan}', [ToolLoanController::class, 'show']);
        });

        Route::middleware('role:admin,editor,bodeguero')->group(function () {
            Route::post('/purchase-orders', [PurchaseOrderController::class, 'store']);
            Route::put('/purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'update']);
            Route::post('/purchase-orders/{purchaseOrder}/receive', [PurchaseOrderController::class, 'receive']);
            Route::post('/purchase-orders/{purchaseOrder}/attachments', [PurchaseOrderController::class, 'storeAttachment']);

            Route::post('/physical-counts', [PhysicalCountController::class, 'store']);
            Route::post('/physical-counts/{physicalCount}/complete', [PhysicalCountController::class, 'complete']);
            Route::post('/physical-counts/{physicalCount}/items/{physicalCountItem}/attachments', [PhysicalCountController::class, 'storeItemAttachment']);

            Route::post('/warranty-claims', [WarrantyClaimController::class, 'store']);
            Route::put('/warranty-claims/{warrantyClaim}/resolve', [WarrantyClaimController::class, 'resolve']);

            Route::post('/tool-loans', [ToolLoanController::class, 'store']);
            Route::post('/tool-loans/{toolLoan}/return', [ToolLoanController::class, 'returnLoan']);
        });

        // ---- Reports, global search, KPIs ----
        // "daily-summary" must be declared before the {report} wildcard so it isn't
        // swallowed as a report slug. Restricted to admin/editor per spec (bodeguero and
        // viewer don't get the daily PDF summary).
        Route::middleware('role:admin,editor')->get('/reports/daily-summary', [DailySummaryController::class, 'index']);
        Route::middleware('permission:reports,view')->group(function () {
            Route::get('/reports', [ReportController::class, 'list']);
            Route::get('/reports/{report}', [ReportController::class, 'index']);
            Route::get('/reports/{report}/export', [ReportController::class, 'export']);
        });
        Route::get('/search', [GlobalSearchController::class, 'index']);
        Route::middleware('permission:kpis,view')->get('/kpis', [KpiController::class, 'index']);

        // ---- Calendar (unified view of movements, transfers and technician visits) ----
        Route::middleware('permission:calendar,view')->get('/calendar', [CalendarController::class, 'index']);

        // ---- Technician visits ----
        Route::get('/technician-visits', [TechnicianVisitController::class, 'index']);
        Route::get('/technician-visits/{technicianVisit}', [TechnicianVisitController::class, 'show']);
        Route::middleware('role:admin,editor,bodeguero')->group(function () {
            Route::post('/technician-visits', [TechnicianVisitController::class, 'store']);
            Route::put('/technician-visits/{technicianVisit}', [TechnicianVisitController::class, 'update']);
            Route::delete('/technician-visits/{technicianVisit}', [TechnicianVisitController::class, 'destroy']);
        });

        // ---- QR / barcode labels ----
        Route::get('/item-serials/{itemSerial}/qrcode', [LabelController::class, 'serialQrCode']);
        Route::get('/item-serials/{itemSerial}/barcode', [LabelController::class, 'serialBarcode']);
        Route::get('/item-lots/{itemLot}/qrcode', [LabelController::class, 'lotQrCode']);
        Route::get('/item-lots/{itemLot}/barcode', [LabelController::class, 'lotBarcode']);
        Route::post('/labels/batch', [LabelController::class, 'batch']);

        // Universal lookup by SKU / serial number / lot code, for the global "Generar QR"
        // search box — auto-detects which of the three the typed/scanned code belongs to.
        Route::get('/products/{code}/resolve', [LabelController::class, 'resolveProductCode']);
        Route::get('/products/{code}/qrcode', [LabelController::class, 'productQrCode']);
        Route::get('/products/{code}/barcode', [LabelController::class, 'productBarcode']);

        // ---- Generic attachments (evidence/backup documents across modules) ----
        Route::get('/attachments', [AttachmentController::class, 'index']);
        Route::get('/attachments/{attachment}/download', [AttachmentController::class, 'download']);
        Route::delete('/attachments/{attachment}', [AttachmentController::class, 'destroy']);
        // Role check moved into AttachmentService::store() — a resource_request's own
        // requester (any role) may attach evidence to their own pending request, while
        // every other attachable type stays restricted to admin/editor/bodeguero.
        Route::post('/attachments', [AttachmentController::class, 'store']);

        // ---- Bulk import (Excel template/preview/confirm + manual entry) ----
        Route::middleware('permission:bulk_imports,view')->group(function () {
            Route::get('/bulk-import/template/{type}', [BulkImportController::class, 'template']);
            Route::get('/bulk-imports', [BulkImportController::class, 'index']);
            Route::get('/bulk-imports/{bulkImport}/errors', [BulkImportController::class, 'downloadErrors']);
        });
        Route::middleware('permission:bulk_imports,create')->group(function () {
            Route::post('/bulk-import/{type}/preview', [BulkImportController::class, 'preview']);
            Route::post('/bulk-import/{type}/confirm', [BulkImportController::class, 'confirm']);
            Route::post('/bulk-import/{type}/manual', [BulkImportController::class, 'manual']);
        });

        // ---- Resource requests (exit/withdrawal requests with admin approval) ----
        Route::middleware('permission:resource_requests,view')->group(function () {
            Route::get('/resource-requests', [ResourceRequestController::class, 'index']);
            Route::get('/resource-requests/{resourceRequest}', [ResourceRequestController::class, 'show']);
            Route::get('/resource-requests/{resourceRequest}/pdf', [ResourceRequestController::class, 'pdf']);
        });
        Route::middleware('permission:resource_requests,create')->post('/resource-requests', [ResourceRequestController::class, 'store']);
        Route::middleware('role:admin')->group(function () {
            Route::put('/resource-requests/{resourceRequest}/approve', [ResourceRequestController::class, 'approve']);
            Route::put('/resource-requests/{resourceRequest}/deny', [ResourceRequestController::class, 'deny']);
        });

        // ---- Notifications (per-user bell, distinct from inventory alerts) ----
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
        Route::put('/notifications/{notification}/read', [NotificationController::class, 'markAsRead']);
    });
});
