<?php

namespace App\Http\Middleware;

use App\Services\PermissionService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class PermissionMiddleware
{
    public function __construct(private readonly PermissionService $permissions)
    {
    }

    public function handle(Request $request, Closure $next, string $module, string $action): Response
    {
        $user = Auth::guard('api')->user();

        if (! $user || ! $user->role || ! $this->permissions->can($user, $module, $action)) {
            throw new AccessDeniedHttpException('No tienes permisos para realizar esta acción.');
        }

        return $next($request);
    }
}
