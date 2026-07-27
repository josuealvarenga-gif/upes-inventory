<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\PurchaseOrder\ReceivePurchaseOrderRequest;
use App\Http\Requests\PurchaseOrder\StorePurchaseOrderAttachmentRequest;
use App\Http\Requests\PurchaseOrder\StorePurchaseOrderRequest;
use App\Http\Requests\PurchaseOrder\UpdatePurchaseOrderRequest;
use App\Http\Resources\AttachmentResource;
use App\Http\Resources\PurchaseOrderResource;
use App\Services\PurchaseOrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class PurchaseOrderController extends Controller
{
    public function __construct(private readonly PurchaseOrderService $purchaseOrders)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $purchaseOrders = $this->purchaseOrders->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['supplier_id', 'status', 'search']),
        );

        return PurchaseOrderResource::collection($purchaseOrders)->response();
    }

    public function store(StorePurchaseOrderRequest $request): JsonResponse
    {
        $purchaseOrder = $this->purchaseOrders->create($request->validated(), Auth::guard('api')->user());

        return (new PurchaseOrderResource($purchaseOrder))->response()->setStatusCode(201);
    }

    public function show(string $purchaseOrder): JsonResponse
    {
        return (new PurchaseOrderResource($this->purchaseOrders->find($purchaseOrder)))->response();
    }

    public function update(UpdatePurchaseOrderRequest $request, string $purchaseOrder): JsonResponse
    {
        return (new PurchaseOrderResource($this->purchaseOrders->update($purchaseOrder, $request->validated())))->response();
    }

    public function receive(ReceivePurchaseOrderRequest $request, string $purchaseOrder): JsonResponse
    {
        $order = $this->purchaseOrders->receive($purchaseOrder, $request->validated(), Auth::guard('api')->user());

        return (new PurchaseOrderResource($order))->response();
    }

    public function storeAttachment(StorePurchaseOrderAttachmentRequest $request, string $purchaseOrder): JsonResponse
    {
        $attachment = $this->purchaseOrders->addAttachment($purchaseOrder, $request->file('file'), Auth::guard('api')->user());

        return (new AttachmentResource($attachment))->response()->setStatusCode(201);
    }
}
