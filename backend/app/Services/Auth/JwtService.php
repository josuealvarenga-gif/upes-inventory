<?php

namespace App\Services\Auth;

use App\Models\User;
use Firebase\JWT\ExpiredException;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\SignatureInvalidException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use stdClass;
use UnexpectedValueException;

class JwtService
{
    private string $secret;

    private string $algo;

    private int $ttlMinutes;

    private int $refreshTtlMinutes;

    private string $issuer;

    private int $leeway;

    public function __construct()
    {
        $this->secret = (string) config('jwt.secret');
        $this->algo = (string) config('jwt.algo', 'HS256');
        $this->ttlMinutes = (int) config('jwt.ttl', 60);
        $this->refreshTtlMinutes = (int) config('jwt.refresh_ttl', 20160);
        $this->issuer = (string) config('jwt.issuer', 'upes-inventory');
        $this->leeway = (int) config('jwt.leeway', 10);

        JWT::$leeway = $this->leeway;
    }

    /**
     * Generate a signed access token for the given user.
     */
    public function generateAccessToken(User $user): string
    {
        return $this->encode([
            'sub' => $user->getKey(),
            'type' => 'access',
            'role' => $user->role?->value,
            'jti' => (string) Str::uuid(),
        ], $this->ttlMinutes);
    }

    /**
     * Generate a signed refresh token for the given user.
     */
    public function generateRefreshToken(User $user): string
    {
        return $this->encode([
            'sub' => $user->getKey(),
            'type' => 'refresh',
            'jti' => (string) Str::uuid(),
        ], $this->refreshTtlMinutes);
    }

    /**
     * Decode and validate a token, returning its claims.
     *
     * @throws ExpiredException|SignatureInvalidException|UnexpectedValueException
     */
    public function decode(string $token): stdClass
    {
        return JWT::decode($token, new Key($this->secret, $this->algo));
    }

    /**
     * Decode a token and assert it is of the given type ("access" or "refresh").
     */
    public function decodeAndAssertType(string $token, string $expectedType): stdClass
    {
        $claims = $this->decode($token);

        if (! isset($claims->type) || $claims->type !== $expectedType) {
            throw new UnexpectedValueException("Invalid token type, expected [{$expectedType}].");
        }

        return $claims;
    }

    public function accessTokenTtlSeconds(): int
    {
        return $this->ttlMinutes * 60;
    }

    /**
     * Revoke a token by blacklisting its "jti" claim until its natural expiry.
     */
    public function blacklist(stdClass $claims): void
    {
        $remaining = max(1, (int) $claims->exp - time());

        Cache::put($this->blacklistKey($claims->jti), true, $remaining);
    }

    public function isBlacklisted(string $jti): bool
    {
        return Cache::has($this->blacklistKey($jti));
    }

    private function blacklistKey(string $jti): string
    {
        return "jwt:blacklist:{$jti}";
    }

    private function encode(array $claims, int $ttlMinutes): string
    {
        $now = time();

        $payload = array_merge([
            'iss' => $this->issuer,
            'iat' => $now,
            'nbf' => $now,
            'exp' => $now + ($ttlMinutes * 60),
        ], $claims);

        return JWT::encode($payload, $this->secret, $this->algo);
    }
}
