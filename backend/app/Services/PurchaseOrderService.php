<?php

namespace App\Services;

use App\Enums\MovementSubtypeEnum;
use App\Enums\MovementTypeEnum;
use App\Enums\PurchaseOrderStatusEnum;
use App\Models\Attachment;
use App\Models\Item;
use App\Models\ItemLot;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class PurchaseOrderService
{
    private const RELATIONS = ['supplier', 'creator', 'items.item', 'attachments'];

    public function __construct(private readonly StockMovementService $stockMovements)
    {
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return PurchaseOrder::query()
            ->with(self::RELATIONS)
            ->when($filters['supplier_id'] ?? null, fn (Builder $q, $v) => $q->where('supplier_id', $v))
            ->when($filters['status'] ?? null, fn (Builder $q, $v) => $q->where('status', $v))
            ->when($filters['search'] ?? null, fn (Builder $q, $search) => $q->where('number', 'ilike', "%{$search}%"))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): PurchaseOrder
    {
        return PurchaseOrder::with(self::RELATIONS)->findOrFail($id);
    }

    public function create(array $data, User $user): PurchaseOrder
    {
        return DB::transaction(function () use ($data, $user) {
            $purchaseOrder = PurchaseOrder::create([
                'number' => $data['number'],
                'supplier_id' => $data['supplier_id'],
                'status' => $data['status'] ?? PurchaseOrderStatusEnum::BORRADOR->value,
                'ordered_at' => $data['ordered_at'] ?? null,
                'expected_at' => $data['expected_at'] ?? null,
                'created_by' => $user->id,
            ]);

            foreach ($data['items'] as $item) {
                PurchaseOrderItem::create([
                    'purchase_order_id' => $purchaseOrder->id,
                    'item_id' => $item['item_id'],
                    'quantity_ordered' => $item['quantity_ordered'],
                    'quantity_received' => 0,
                    'unit_price' => $item['unit_price'],
                ]);
            }

            return $purchaseOrder->fresh(self::RELATIONS);
        });
    }

    public function update(string $id, array $data): PurchaseOrder
    {
        return DB::transaction(function () use ($id, $data) {
            $purchaseOrder = PurchaseOrder::findOrFail($id);

            $purchaseOrder->update(array_intersect_key($data, array_flip([
                'supplier_id', 'status', 'ordered_at', 'expected_at',
            ])));

            if (! empty($data['items'])) {
                foreach ($data['items'] as $item) {
                    if (! empty($item['id'])) {
                        PurchaseOrderItem::where('purchase_order_id', $purchaseOrder->id)
                            ->where('id', $item['id'])
                            ->update([
                                'item_id' => $item['item_id'],
                                'quantity_ordered' => $item['quantity_ordered'],
                                'unit_price' => $item['unit_price'],
                            ]);
                    } else {
                        PurchaseOrderItem::create([
                            'purchase_order_id' => $purchaseOrder->id,
                            'item_id' => $item['item_id'],
                            'quantity_ordered' => $item['quantity_ordered'],
                            'quantity_received' => 0,
                            'unit_price' => $item['unit_price'],
                        ]);
                    }
                }
            }

            return $purchaseOrder->fresh(self::RELATIONS);
        });
    }

    /**
     * Receives (fully or partially) a purchase order: bumps quantity_received on each
     * line, registers an "in" stock movement per item, creates an ItemLot for
     * lot-tracked (material) items, and recalculates the order's overall status.
     */
    public function receive(string $id, array $data, User $user): PurchaseOrder
    {
        return DB::transaction(function () use ($id, $data, $user) {
            /** @var PurchaseOrder $purchaseOrder */
            $purchaseOrder = PurchaseOrder::with('items.item')->lockForUpdate()->findOrFail($id);

            $lotCodesByItem = $data['lot_codes_by_item'] ?? [];

            foreach ($data['items'] as $received) {
                /** @var PurchaseOrderItem|null $line */
                $line = $purchaseOrder->items->firstWhere('id', $received['purchase_order_item_id']);

                if (! $line) {
                    continue;
                }

                $quantityReceived = (float) $received['quantity_received'];

                $line->quantity_received = (float) $line->quantity_received + $quantityReceived;
                $line->save();

                /** @var Item $item */
                $item = $line->item ?? Item::findOrFail($line->item_id);

                // Create the lot first (with quantity 0) so the stock movement below can
                // reference its id — register() then adds the received quantity to it via
                // its lot context handling. Otherwise the movement's lot_id would be empty
                // and kardex/lot traceability would never link the entry to its lot.
                $lotId = null;

                if ($item->isLotTracked()) {
                    $lotCode = $lotCodesByItem[$item->id]
                        ?? sprintf('OC-%s-%s', $purchaseOrder->number, now()->format('Ymd'));

                    $lot = ItemLot::create([
                        'item_id' => $item->id,
                        'lot_code' => $lotCode,
                        'quantity' => 0,
                        'supplier_id' => $purchaseOrder->supplier_id,
                        'received_at' => now(),
                        'unit_cost' => $line->unit_price,
                    ]);

                    $lotId = $lot->id;
                }

                $this->stockMovements->register(
                    $item->id,
                    MovementTypeEnum::IN->value,
                    (int) round($quantityReceived),
                    "Recepción OC {$purchaseOrder->number}",
                    $user,
                    [
                        'subtype' => MovementSubtypeEnum::COMPRA->value,
                        'supplier_id' => $purchaseOrder->supplier_id,
                        'purchase_order_id' => $purchaseOrder->id,
                        'purchase_order_number' => $purchaseOrder->number,
                        'invoice_number' => $data['invoice_number'] ?? null,
                        'lot_id' => $lotId,
                    ],
                );
            }

            $purchaseOrder->refresh();
            $purchaseOrder->load('items');

            $purchaseOrder->status = $this->resolveStatusAfterReceive($purchaseOrder);
            $purchaseOrder->save();

            return $purchaseOrder->fresh(self::RELATIONS);
        });
    }

    private function resolveStatusAfterReceive(PurchaseOrder $purchaseOrder): string
    {
        $allComplete = true;
        $anyReceived = false;

        foreach ($purchaseOrder->items as $line) {
            if ((float) $line->quantity_received > 0) {
                $anyReceived = true;
            }

            if ((float) $line->quantity_received < (float) $line->quantity_ordered) {
                $allComplete = false;
            }
        }

        if ($allComplete) {
            return PurchaseOrderStatusEnum::RECIBIDA_COMPLETA->value;
        }

        if ($anyReceived) {
            return PurchaseOrderStatusEnum::RECIBIDA_PARCIAL->value;
        }

        return $purchaseOrder->status instanceof PurchaseOrderStatusEnum
            ? $purchaseOrder->status->value
            : $purchaseOrder->status;
    }

    public function addAttachment(string $id, UploadedFile $file, User $user): Attachment
    {
        $purchaseOrder = PurchaseOrder::findOrFail($id);

        $path = $file->store('attachments', 'public');

        return Attachment::create([
            'attachable_type' => 'purchase_order',
            'attachable_id' => $purchaseOrder->id,
            'file_path' => $path,
            'file_name' => $file->getClientOriginalName(),
            'uploaded_by' => $user->id,
        ]);
    }
}
