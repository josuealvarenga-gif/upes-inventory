<?php

namespace App\Services;

use App\Enums\NotificationTypeEnum;
use App\Enums\ResourceRequestStatusEnum;
use App\Models\ResourceRequest;
use App\Models\User;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as PdfObject;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class ResourceRequestService
{
    private const RELATIONS = ['user', 'responder', 'items.item', 'attachments'];

    public function __construct(
        private readonly StockMovementService $stockMovements,
        private readonly NotificationService $notifications,
    ) {
    }

    public function paginate(int $perPage, array $filters, User $requester): LengthAwarePaginator
    {
        return ResourceRequest::query()
            ->with(self::RELATIONS)
            ->when(! $requester->isAdmin(), fn (Builder $q) => $q->where('user_id', $requester->id))
            ->when($filters['status'] ?? null, fn (Builder $q, $v) => $q->where('status', $v))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function find(string $id): ResourceRequest
    {
        return ResourceRequest::with(self::RELATIONS)->findOrFail($id);
    }

    public function create(array $data, User $user): ResourceRequest
    {
        $request = DB::transaction(function () use ($data, $user) {
            $resourceRequest = ResourceRequest::create([
                'user_id' => $user->id,
                'reason' => $data['reason'],
                'status' => ResourceRequestStatusEnum::PENDIENTE->value,
            ]);

            foreach ($data['items'] as $line) {
                $resourceRequest->items()->create([
                    'item_id' => $line['item_id'],
                    'quantity' => $line['quantity'],
                ]);
            }

            return $resourceRequest;
        });

        $this->notifications->notifyAdmins(
            NotificationTypeEnum::RESOURCE_REQUEST_CREATED->value,
            "{$user->name} creó una nueva solicitud de salida.",
            'resource_request',
            $request->id,
        );

        return $request->fresh(self::RELATIONS);
    }

    public function approve(string $id, User $admin): ResourceRequest
    {
        $resourceRequest = $this->find($id);

        if ($resourceRequest->status !== ResourceRequestStatusEnum::PENDIENTE) {
            abort(409, 'Esta solicitud ya fue respondida.');
        }

        DB::transaction(function () use ($resourceRequest, $admin) {
            foreach ($resourceRequest->items as $line) {
                $this->stockMovements->register(
                    $line->item_id,
                    'out',
                    $line->quantity,
                    "Salida por solicitud aprobada #{$resourceRequest->id}",
                    $admin,
                    ['subtype' => 'consumo_interno'],
                );
            }

            $resourceRequest->update([
                'status' => ResourceRequestStatusEnum::APROBADA->value,
                'responded_by' => $admin->id,
                'responded_at' => now(),
            ]);
        });

        $this->notifications->notify(
            $resourceRequest->user_id,
            NotificationTypeEnum::RESOURCE_REQUEST_APPROVED->value,
            'Tu solicitud de salida fue aprobada.',
            'resource_request',
            $resourceRequest->id,
        );

        return $resourceRequest->fresh(self::RELATIONS);
    }

    public function deny(string $id, string $comment, User $admin): ResourceRequest
    {
        $resourceRequest = $this->find($id);

        if ($resourceRequest->status !== ResourceRequestStatusEnum::PENDIENTE) {
            abort(409, 'Esta solicitud ya fue respondida.');
        }

        $resourceRequest->update([
            'status' => ResourceRequestStatusEnum::DENEGADA->value,
            'admin_comment' => $comment,
            'responded_by' => $admin->id,
            'responded_at' => now(),
        ]);

        $this->notifications->notify(
            $resourceRequest->user_id,
            NotificationTypeEnum::RESOURCE_REQUEST_DENIED->value,
            "Tu solicitud de salida fue denegada: {$comment}",
            'resource_request',
            $resourceRequest->id,
        );

        return $resourceRequest->fresh(self::RELATIONS);
    }

    public function buildPdf(string $id): PdfObject
    {
        $resourceRequest = $this->find($id);

        return Pdf::loadView('resource-requests.pdf', ['resourceRequest' => $resourceRequest])->setPaper('letter');
    }
}
