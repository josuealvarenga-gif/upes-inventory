<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('physical_count_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('physical_count_id')->constrained('physical_counts')->cascadeOnDelete();
            $table->foreignUuid('item_id')->constrained('items')->restrictOnDelete();
            $table->foreignUuid('serial_id')->nullable()->constrained('item_serials')->nullOnDelete();
            $table->foreignUuid('lot_id')->nullable()->constrained('item_lots')->nullOnDelete();
            $table->decimal('expected_quantity', 14, 2)->default(0);
            $table->decimal('counted_quantity', 14, 2)->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('physical_count_items');
    }
};
