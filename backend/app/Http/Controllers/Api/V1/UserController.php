<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\User\StoreUserRequest;
use App\Http\Requests\User\UpdateProfilePhotoRequest;
use App\Http\Requests\User\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Services\UserService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class UserController extends Controller
{
    public function __construct(private readonly UserService $users)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $users = $this->users->paginate(
            (int) $request->integer('per_page', 15),
            $request->only(['search', 'role']),
        );

        return UserResource::collection($users)->response();
    }

    public function store(StoreUserRequest $request): JsonResponse
    {
        $user = $this->users->create($request->validated(), Auth::guard('api')->user());

        return (new UserResource($user))->response()->setStatusCode(201);
    }

    public function show(string $user): JsonResponse
    {
        return (new UserResource($this->users->find($user)))->response();
    }

    public function update(UpdateUserRequest $request, string $user): JsonResponse
    {
        $updated = $this->users->update($user, $request->validated(), Auth::guard('api')->user());

        return (new UserResource($updated))->response();
    }

    public function destroy(string $user): JsonResponse
    {
        $this->users->delete($user, (string) Auth::guard('api')->id());

        return response()->json(['message' => 'Usuario eliminado correctamente.']);
    }

    public function updatePhoto(UpdateProfilePhotoRequest $request, string $user): JsonResponse
    {
        $updated = $this->users->updatePhoto($user, $request->file('photo'), Auth::guard('api')->user());

        return (new UserResource($updated))->response();
    }

    public function destroyPhoto(string $user): JsonResponse
    {
        $updated = $this->users->removePhoto($user, Auth::guard('api')->user());

        return (new UserResource($updated))->response();
    }
}
