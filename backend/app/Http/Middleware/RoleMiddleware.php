<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = Auth::guard('api')->user();

        // super_admin bypasses every fixed-role gate unconditionally, regardless
        // of which roles the route lists — it sits above the normal role list,
        // not as one more entry in it.
        if ($user && $user->isSuperAdmin()) {
            return $next($request);
        }

        if (! $user || ! $user->hasAnyRole($roles)) {
            throw new AccessDeniedHttpException('No tienes permisos para realizar esta acción.');
        }

        return $next($request);
    }
}
