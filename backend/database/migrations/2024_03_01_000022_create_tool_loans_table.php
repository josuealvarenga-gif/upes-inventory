<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tool_loans', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('item_id')->constrained('items')->restrictOnDelete();
            $table->foreignUuid('serial_id')->nullable()->constrained('item_serials')->nullOnDelete();
            $table->foreignUuid('technician_id')->constrained('technicians')->restrictOnDelete();
            $table->timestamp('loaned_at')->useCurrent();
            $table->date('expected_return_at');
            $table->timestamp('returned_at')->nullable();
            $table->string('status', 20)->default('prestado');
            $table->timestamps();

            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tool_loans');
    }
};
