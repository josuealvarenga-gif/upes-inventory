<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transfer\StoreTransferRequest;
use App\Http\Resources\TransferResource;
use App\Services\TransferService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TransferController extends Controller
{
    public function __construct(private readonly TransferService $transfers)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $transfers = $this->transfers->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['item_id', 'from_holder_id', 'to_holder_id']),
        );

        return TransferResource::collection($transfers)->response();
    }

    public function store(StoreTransferRequest $request): JsonResponse
    {
        $transfer = $this->transfers->create($request->validated(), Auth::guard('api')->user());

        return (new TransferResource($transfer))->response()->setStatusCode(201);
    }
}
