<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Attachment\StoreAttachmentRequest;
use App\Http\Resources\AttachmentResource;
use App\Services\AttachmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;

class AttachmentController extends Controller
{
    public function __construct(private readonly AttachmentService $attachments)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'attachable_type' => ['required', 'string'],
            'attachable_id' => ['required', 'uuid'],
        ]);

        $attachments = $this->attachments->forAttachable(
            $validated['attachable_type'],
            $validated['attachable_id'],
        );

        return AttachmentResource::collection($attachments)->response();
    }

    public function store(StoreAttachmentRequest $request): JsonResponse
    {
        $attachment = $this->attachments->store(
            $request->validated('attachable_type'),
            $request->validated('attachable_id'),
            $request->file('file'),
            Auth::guard('api')->user(),
        );

        return (new AttachmentResource($attachment))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function download(string $attachment): \Symfony\Component\HttpFoundation\BinaryFileResponse
    {
        $file = $this->attachments->download($attachment);

        return response()->download($file['path'], $file['name']);
    }

    public function destroy(string $attachment): JsonResponse
    {
        $this->attachments->delete($attachment, Auth::guard('api')->user());

        return response()->json(['message' => 'Adjunto eliminado correctamente.']);
    }
}
