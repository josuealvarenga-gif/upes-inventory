<?php

namespace App\Http\Controllers\Api\V1;

use App\Exports\DatabaseOverviewExport;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\DatabaseOverviewRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\ItemResource;
use App\Http\Resources\LocationResource;
use App\Http\Resources\StockMovementResource;
use App\Http\Resources\SupplierResource;
use App\Http\Resources\UserResource;
use App\Services\DatabaseOverviewService;
use Illuminate\Http\JsonResponse;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DatabaseOverviewController extends Controller
{
    private const RESOURCES = [
        'users' => UserResource::class,
        'categories' => CategoryResource::class,
        'locations' => LocationResource::class,
        'suppliers' => SupplierResource::class,
        'items' => ItemResource::class,
        'stock_movements' => StockMovementResource::class,
    ];

    public function __construct(private readonly DatabaseOverviewService $overview)
    {
    }

    public function index(DatabaseOverviewRequest $request): JsonResponse
    {
        $table = $request->validated('table');

        $paginator = $this->overview->paginate(
            $table,
            $request->validated(),
            (int) $request->integer('per_page', 15),
            $request->input('sort_by'),
            $request->input('sort_dir', 'desc'),
        );

        $resourceClass = self::RESOURCES[$table];

        return $resourceClass::collection($paginator)->response();
    }

    public function export(DatabaseOverviewRequest $request): BinaryFileResponse
    {
        $table = $request->validated('table');

        $export = new DatabaseOverviewExport(
            $this->overview,
            $table,
            $request->validated(),
            $request->input('sort_by'),
            $request->input('sort_dir', 'desc'),
        );

        $fileName = sprintf('%s_%s.xlsx', $table, now()->format('Y-m-d_His'));

        return Excel::download($export, $fileName);
    }
}
