<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('item_lots', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('item_id')->constrained('items')->cascadeOnDelete();
            $table->string('lot_code');
            $table->decimal('quantity', 14, 2)->default(0);
            $table->foreignUuid('supplier_id')->nullable()->constrained('suppliers')->nullOnDelete();
            $table->date('received_at')->nullable();
            $table->date('expires_at')->nullable();
            $table->decimal('unit_cost', 12, 4)->default(0);
            $table->foreignUuid('current_holder_id')->nullable()->constrained('inventory_holders')->nullOnDelete();
            $table->string('bin_location')->nullable();
            $table->timestamps();

            // A lot_code can appear in more than one row: a lot's quantity may be split
            // across several holders (e.g. part in bodega, part transferred to a technician).
            $table->index(['item_id', 'lot_code']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('item_lots');
    }
};
