<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ChangePasswordRequest;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RefreshTokenRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\Auth\AuthService;
use App\Services\Auth\PasswordResetService;
use App\Services\PermissionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class AuthController extends Controller
{
    public function __construct(
        private readonly AuthService $authService,
        private readonly PermissionService $permissions,
        private readonly PasswordResetService $passwordResets,
    ) {
    }

    // No public self-registration endpoint — the only way a user is created is
    // through an admin/super_admin via UserController@store (Gestión de
    // usuarios), which is entirely independent of this controller.

    public function login(LoginRequest $request): JsonResponse
    {
        $result = $this->authService->login(
            $request->validated('email'),
            $request->validated('password'),
        );

        return $this->tokenResponse($result);
    }

    public function refresh(RefreshTokenRequest $request): JsonResponse
    {
        $result = $this->authService->refresh($request->validated('refresh_token'));

        return $this->tokenResponse($result);
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request->bearerToken() ?? '');

        return response()->json(['message' => 'Sesión cerrada correctamente.']);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = Auth::guard('api')->user();

        return (new UserResource($user))
            ->additional(['permissions' => $this->permissions->getMatrixForUser($user)])
            ->response();
    }

    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        $this->passwordResets->sendResetLink($request->validated('email'));

        // Deliberately identical response whether or not the email exists.
        return response()->json([
            'message' => 'Si el correo existe en nuestro sistema, se envió un enlace de recuperación.',
        ]);
    }

    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $this->passwordResets->reset(
            $request->validated('email'),
            $request->validated('token'),
            $request->validated('password'),
        );

        return response()->json(['message' => 'Contraseña restablecida correctamente.']);
    }

    public function changePassword(ChangePasswordRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = Auth::guard('api')->user();

        if (! Hash::check($request->validated('current_password'), $user->password)) {
            throw new AccessDeniedHttpException('La contraseña actual no es correcta.');
        }

        $user->update(['password' => Hash::make($request->validated('password'))]);

        return response()->json(['message' => 'Contraseña actualizada correctamente.']);
    }

    private function tokenResponse(array $result): JsonResponse
    {
        return response()->json([
            'user' => new UserResource($result['user']),
            'permissions' => $this->permissions->getMatrixForUser($result['user']),
            'access_token' => $result['access_token'],
            'refresh_token' => $result['refresh_token'],
            'token_type' => 'Bearer',
            'expires_in' => $result['expires_in'],
        ]);
    }
}
