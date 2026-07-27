<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('item_serials', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('item_id')->constrained('items')->cascadeOnDelete();
            $table->string('serial_number')->unique();
            $table->date('purchase_date')->nullable();
            $table->foreignUuid('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->foreignUuid('current_holder_id')->nullable()->constrained('inventory_holders')->nullOnDelete();
            $table->foreignUuid('client_id')->nullable()->constrained('clients')->nullOnDelete();
            $table->text('installation_address')->nullable();
            $table->foreignUuid('technician_id')->nullable()->constrained('technicians')->nullOnDelete();
            $table->date('warranty_expires_at')->nullable();
            $table->string('bin_location')->nullable();
            $table->string('status', 20)->default('en_bodega');
            $table->timestamps();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('item_serials');
    }
};
