<?php

namespace App\Auth;

use App\Services\Auth\JwtService;
use Illuminate\Auth\GuardHelpers;
use Illuminate\Contracts\Auth\Guard;
use Illuminate\Contracts\Auth\UserProvider;
use Illuminate\Http\Request;
use Throwable;

class JwtGuard implements Guard
{
    use GuardHelpers;

    public function __construct(
        UserProvider $provider,
        private readonly Request $request,
        private readonly JwtService $jwt
    ) {
        $this->provider = $provider;
    }

    public function user()
    {
        if (! is_null($this->user)) {
            return $this->user;
        }

        $token = $this->tokenFromRequest();

        if (! $token) {
            return null;
        }

        try {
            $claims = $this->jwt->decodeAndAssertType($token, 'access');
        } catch (Throwable) {
            return null;
        }

        if ($this->jwt->isBlacklisted($claims->jti)) {
            return null;
        }

        $user = $this->provider->retrieveById($claims->sub);

        if ($user && isset($user->is_active) && ! $user->is_active) {
            return null;
        }

        return $this->user = $user;
    }

    public function validate(array $credentials = []): bool
    {
        if (empty($credentials['email']) || empty($credentials['password'])) {
            return false;
        }

        $user = $this->provider->retrieveByCredentials($credentials);

        return $user && $this->provider->validateCredentials($user, $credentials);
    }

    public function tokenFromRequest(): ?string
    {
        return $this->request->bearerToken() ?? $this->request->input('token');
    }
}
