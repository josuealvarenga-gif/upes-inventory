<?php

namespace App\Services;

use App\Enums\RoleEnum;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class NotificationService
{
    public function paginate(string $userId, int $perPage, array $filters): LengthAwarePaginator
    {
        return Notification::query()
            ->where('user_id', $userId)
            ->when(array_key_exists('is_read', $filters) && $filters['is_read'] !== null, fn ($q) => $q->where('is_read', filter_var($filters['is_read'], FILTER_VALIDATE_BOOLEAN)))
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function unreadCount(string $userId): int
    {
        return Notification::query()->where('user_id', $userId)->where('is_read', false)->count();
    }

    public function markAsRead(string $id, string $userId): Notification
    {
        $notification = Notification::query()->where('user_id', $userId)->findOrFail($id);
        $notification->update(['is_read' => true]);

        return $notification;
    }

    public function notify(string $userId, string $type, string $message, ?string $referenceType = null, ?string $referenceId = null): Notification
    {
        return Notification::create([
            'user_id' => $userId,
            'type' => $type,
            'message' => $message,
            'reference_type' => $referenceType,
            'reference_id' => $referenceId,
            'is_read' => false,
        ]);
    }

    /**
     * @return array<int, Notification>
     */
    public function notifyAdmins(string $type, string $message, ?string $referenceType = null, ?string $referenceId = null): array
    {
        return User::query()
            ->where('role', RoleEnum::ADMIN->value)
            ->where('is_active', true)
            ->get()
            ->map(fn (User $admin) => $this->notify($admin->id, $type, $message, $referenceType, $referenceId))
            ->all();
    }
}
