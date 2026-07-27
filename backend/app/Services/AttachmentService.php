<?php

namespace App\Services;

use App\Exceptions\ConflictException;
use App\Models\Attachment;
use App\Models\ResourceRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class AttachmentService
{
    public const ALLOWED_TYPES = [
        'stock_movement',
        'purchase_order',
        'physical_count_item',
        'transfer',
        'work_order',
        'supplier',
        'resource_request',
    ];

    public function forAttachable(string $attachableType, string $attachableId): Collection
    {
        $this->assertValidType($attachableType);

        return Attachment::query()
            ->where('attachable_type', $attachableType)
            ->where('attachable_id', $attachableId)
            ->with('uploader')
            ->latest()
            ->get();
    }

    public function store(string $attachableType, string $attachableId, UploadedFile $file, User $user): Attachment
    {
        $this->assertValidType($attachableType);
        $this->assertCanUpload($attachableType, $attachableId, $user);

        $path = Storage::disk('public')->putFile("attachments/{$attachableType}/{$attachableId}", $file);

        return Attachment::create([
            'attachable_type' => $attachableType,
            'attachable_id' => $attachableId,
            'file_path' => $path,
            'file_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getClientMimeType(),
            'size' => $file->getSize(),
            'uploaded_by' => $user->id,
        ]);
    }

    public function download(string $id): array
    {
        $attachment = Attachment::findOrFail($id);

        return [
            'path' => Storage::disk('public')->path($attachment->file_path),
            'name' => $attachment->file_name,
        ];
    }

    public function delete(string $id, User $user): void
    {
        $attachment = Attachment::findOrFail($id);

        if (! $user->isAdmin() && $attachment->uploaded_by !== $user->id) {
            throw new AccessDeniedHttpException('No tiene permiso para eliminar este adjunto.');
        }

        Storage::disk('public')->delete($attachment->file_path);

        $attachment->delete();
    }

    private function assertValidType(string $attachableType): void
    {
        if (! in_array($attachableType, self::ALLOWED_TYPES, true)) {
            throw new ConflictException('Tipo de adjunto no válido.');
        }
    }

    /**
     * Every other attachable type is staff-only (admin/editor/bodeguero), matching the
     * write access those modules already require. resource_request is the exception:
     * its own requester — who may be a viewer/técnico with no write access anywhere
     * else — needs to attach evidence to their own request, so ownership of a still-
     * pending request also grants upload rights there.
     */
    private function assertCanUpload(string $attachableType, string $attachableId, User $user): void
    {
        if ($user->isAdmin() || $user->hasAnyRole(['editor', 'bodeguero'])) {
            return;
        }

        if ($attachableType === 'resource_request') {
            $resourceRequest = ResourceRequest::find($attachableId);

            if ($resourceRequest && $resourceRequest->user_id === $user->id) {
                return;
            }
        }

        throw new AccessDeniedHttpException('No tiene permiso para adjuntar archivos aquí.');
    }
}
