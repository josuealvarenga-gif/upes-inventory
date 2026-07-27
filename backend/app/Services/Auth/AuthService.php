<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Support\Facades\Hash;
use UnexpectedValueException;

class AuthService
{
    public function __construct(private readonly JwtService $jwt)
    {
    }

    /**
     * @return array{user: User, access_token: string, refresh_token: string, expires_in: int}
     */
    public function login(string $email, string $password): array
    {
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            throw new AuthenticationException('Credenciales inválidas.');
        }

        if (! $user->is_active) {
            throw new AuthenticationException('Esta cuenta está deshabilitada.');
        }

        return $this->issueTokens($user);
    }

    /**
     * @return array{user: User, access_token: string, refresh_token: string, expires_in: int}
     */
    public function refresh(string $refreshToken): array
    {
        try {
            $claims = $this->jwt->decodeAndAssertType($refreshToken, 'refresh');
        } catch (\Throwable) {
            throw new UnexpectedValueException('El token de actualización es inválido o ha expirado.');
        }

        if ($this->jwt->isBlacklisted($claims->jti)) {
            throw new UnexpectedValueException('El token de actualización ya fue utilizado.');
        }

        $user = User::findOrFail($claims->sub);

        if (! $user->is_active) {
            throw new AuthenticationException('Esta cuenta está deshabilitada.');
        }

        // Rotate: the previous refresh token can no longer be reused.
        $this->jwt->blacklist($claims);

        return $this->issueTokens($user);
    }

    public function logout(string $accessToken): void
    {
        try {
            $claims = $this->jwt->decodeAndAssertType($accessToken, 'access');
            $this->jwt->blacklist($claims);
        } catch (\Throwable) {
            // Token already invalid/expired: nothing to revoke.
        }
    }

    /**
     * @return array{user: User, access_token: string, refresh_token: string, expires_in: int}
     */
    private function issueTokens(User $user): array
    {
        return [
            'user' => $user,
            'access_token' => $this->jwt->generateAccessToken($user),
            'refresh_token' => $this->jwt->generateRefreshToken($user),
            'expires_in' => $this->jwt->accessTokenTtlSeconds(),
        ];
    }
}
