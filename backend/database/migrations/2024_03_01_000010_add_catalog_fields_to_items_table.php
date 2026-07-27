<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('items', function (Blueprint $table) {
            $table->string('barcode')->nullable()->unique()->after('sku');
            $table->string('brand')->nullable()->after('name');
            $table->string('model')->nullable()->after('brand');
            $table->string('image_path')->nullable()->after('description');
            $table->string('type', 20)->nullable()->after('supplier_id');
            $table->integer('max_stock')->nullable()->after('min_stock');
            $table->integer('reorder_point')->nullable()->after('max_stock');
            $table->unsignedInteger('warranty_months')->nullable()->after('unit_price');
            $table->unsignedInteger('estimated_lifetime_months')->nullable()->after('warranty_months');
            $table->string('purchase_unit')->nullable()->after('unit');
            $table->decimal('purchase_to_base_factor', 12, 4)->default(1)->after('purchase_unit');
            $table->string('bin_location')->nullable()->after('estimated_lifetime_months');

            $table->index('type');
        });
    }

    public function down(): void
    {
        Schema::table('items', function (Blueprint $table) {
            $table->dropIndex(['type']);
            $table->dropColumn([
                'barcode', 'brand', 'model', 'image_path', 'type', 'max_stock', 'reorder_point',
                'warranty_months', 'estimated_lifetime_months', 'purchase_unit', 'purchase_to_base_factor', 'bin_location',
            ]);
        });
    }
};
