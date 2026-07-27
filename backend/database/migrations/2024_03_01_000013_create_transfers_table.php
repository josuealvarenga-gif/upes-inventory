<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transfers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('item_id')->constrained('items')->cascadeOnDelete();
            $table->foreignUuid('from_holder_id')->nullable()->constrained('inventory_holders')->nullOnDelete();
            $table->foreignUuid('to_holder_id')->constrained('inventory_holders')->cascadeOnDelete();
            $table->foreignUuid('serial_id')->nullable()->constrained('item_serials')->nullOnDelete();
            $table->foreignUuid('lot_id')->nullable()->constrained('item_lots')->nullOnDelete();
            $table->decimal('quantity', 14, 2)->nullable();
            $table->string('status', 20)->default('completada');
            $table->foreignUuid('user_id')->constrained('users')->restrictOnDelete();
            $table->timestamp('transferred_at')->useCurrent();
            $table->timestamps();

            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transfers');
    }
};
