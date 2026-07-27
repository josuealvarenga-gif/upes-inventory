<?php

return [

    /*
     * Secret key used to sign access & refresh tokens (HS256).
     */
    'secret' => env('JWT_SECRET'),

    /*
     * Algorithm used to sign the tokens.
     */
    'algo' => env('JWT_ALGO', 'HS256'),

    /*
     * Access token time-to-live, in minutes.
     */
    'ttl' => (int) env('JWT_TTL', 60),

    /*
     * Refresh token time-to-live, in minutes.
     */
    'refresh_ttl' => (int) env('JWT_REFRESH_TTL', 20160),

    /*
     * Issuer claim ("iss") embedded in every issued token.
     */
    'issuer' => env('APP_URL', 'http://localhost'),

    /*
     * Leeway (in seconds) allowed for clock skew when validating tokens.
     */
    'leeway' => (int) env('JWT_LEEWAY', 10),

];
