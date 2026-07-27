<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inventory_holders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('holder_type', 30);
            $table->foreignUuid('location_id')->nullable()->constrained('locations')->cascadeOnDelete();
            $table->foreignUuid('vehicle_id')->nullable()->constrained('vehicles')->cascadeOnDelete();
            $table->foreignUuid('technician_id')->nullable()->constrained('technicians')->cascadeOnDelete();
            $table->foreignUuid('project_id')->nullable()->constrained('projects')->cascadeOnDelete();
            $table->timestamps();

            $table->index('holder_type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inventory_holders');
    }
};
