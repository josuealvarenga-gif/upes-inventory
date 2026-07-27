<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\WarrantyClaim\ResolveWarrantyClaimRequest;
use App\Http\Requests\WarrantyClaim\StoreWarrantyClaimRequest;
use App\Http\Resources\WarrantyClaimResource;
use App\Services\WarrantyClaimService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class WarrantyClaimController extends Controller
{
    public function __construct(private readonly WarrantyClaimService $warrantyClaims)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $claims = $this->warrantyClaims->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['status', 'item_serial_id', 'supplier_id']),
        );

        return WarrantyClaimResource::collection($claims)->response();
    }

    public function store(StoreWarrantyClaimRequest $request): JsonResponse
    {
        $claim = $this->warrantyClaims->create($request->validated(), Auth::guard('api')->user());

        return (new WarrantyClaimResource($claim))->response()->setStatusCode(201);
    }

    public function show(string $warrantyClaim): JsonResponse
    {
        return (new WarrantyClaimResource($this->warrantyClaims->find($warrantyClaim)))->response();
    }

    public function resolve(ResolveWarrantyClaimRequest $request, string $warrantyClaim): JsonResponse
    {
        $claim = $this->warrantyClaims->resolve($warrantyClaim, $request->validated());

        return (new WarrantyClaimResource($claim))->response();
    }
}
