<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('stock_movements', function (Blueprint $table) {
            $table->string('subtype', 30)->nullable()->after('type');

            // Entry context
            $table->foreignUuid('supplier_id')->nullable()->after('note')->constrained('suppliers')->nullOnDelete();
            $table->string('invoice_number')->nullable()->after('supplier_id');
            $table->string('purchase_order_number')->nullable()->after('invoice_number');
            $table->foreignUuid('lot_id')->nullable()->after('purchase_order_number')->constrained('item_lots')->nullOnDelete();
            $table->foreignUuid('serial_id')->nullable()->after('lot_id')->constrained('item_serials')->nullOnDelete();

            // Exit / transfer context
            $table->foreignUuid('holder_id')->nullable()->after('serial_id')->constrained('inventory_holders')->nullOnDelete();
            $table->foreignUuid('technician_id')->nullable()->after('holder_id')->constrained('technicians')->nullOnDelete();
            $table->foreignUuid('crew_id')->nullable()->after('technician_id')->constrained('crews')->nullOnDelete();
            $table->foreignUuid('vehicle_id')->nullable()->after('crew_id')->constrained('vehicles')->nullOnDelete();
            $table->foreignUuid('project_id')->nullable()->after('vehicle_id')->constrained('projects')->nullOnDelete();
            $table->foreignUuid('work_order_id')->nullable()->after('project_id')->constrained('work_orders')->nullOnDelete();
            $table->foreignUuid('client_id')->nullable()->after('work_order_id')->constrained('clients')->nullOnDelete();

            $table->index('subtype');
        });
    }

    public function down(): void
    {
        Schema::table('stock_movements', function (Blueprint $table) {
            $table->dropColumn([
                'subtype', 'supplier_id', 'invoice_number', 'purchase_order_number', 'lot_id', 'serial_id',
                'holder_id', 'technician_id', 'crew_id', 'vehicle_id', 'project_id', 'work_order_id', 'client_id',
            ]);
        });
    }
};
