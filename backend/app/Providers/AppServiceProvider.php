<?php

namespace App\Providers;

use App\Auth\JwtGuard;
use App\Models\PhysicalCountItem;
use App\Models\PurchaseOrder;
use App\Models\ResourceRequest;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\Transfer;
use App\Models\WorkOrder;
use App\Services\Auth\JwtService;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(JwtService::class, fn () => new JwtService());
    }

    public function boot(): void
    {
        Auth::extend('jwt', function ($app, string $name, array $config) {
            return new JwtGuard(
                Auth::createUserProvider($config['provider']),
                $app['request'],
                $app->make(JwtService::class)
            );
        });

        Relation::enforceMorphMap([
            'stock_movement' => StockMovement::class,
            'purchase_order' => PurchaseOrder::class,
            'physical_count_item' => PhysicalCountItem::class,
            'transfer' => Transfer::class,
            'work_order' => WorkOrder::class,
            'supplier' => Supplier::class,
            'resource_request' => ResourceRequest::class,
        ]);
    }
}
