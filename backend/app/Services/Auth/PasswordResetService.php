<?php

namespace App\Services\Auth;

use App\Mail\ResetPasswordMail;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class PasswordResetService
{
    private const TOKEN_TTL_MINUTES = 60;

    /**
     * Always succeeds from the caller's point of view (never reveals whether
     * the email exists) — only actually sends/queues a mail when a matching,
     * active user is found.
     */
    public function sendResetLink(string $email): void
    {
        $user = User::where('email', $email)->where('is_active', true)->first();

        if (! $user) {
            return;
        }

        $token = Str::random(64);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $user->email],
            ['token' => Hash::make($token), 'created_at' => now()],
        );

        $resetUrl = sprintf(
            '%s/reset-password?token=%s&email=%s',
            rtrim(config('app.url'), '/'),
            $token,
            urlencode($user->email),
        );

        Mail::to($user->email)->queue(new ResetPasswordMail($user->name, $resetUrl));
    }

    /**
     * @throws \Symfony\Component\HttpKernel\Exception\HttpException on an invalid/expired token
     */
    public function reset(string $email, string $token, string $newPassword): void
    {
        $record = DB::table('password_reset_tokens')->where('email', $email)->first();

        if (! $record || ! Hash::check($token, $record->token)) {
            abort(422, 'El enlace de recuperación no es válido.');
        }

        if (now()->diffInMinutes($record->created_at) > self::TOKEN_TTL_MINUTES) {
            DB::table('password_reset_tokens')->where('email', $email)->delete();
            abort(422, 'El enlace de recuperación ha expirado. Solicita uno nuevo.');
        }

        $user = User::where('email', $email)->firstOrFail();
        $user->update(['password' => Hash::make($newPassword)]);

        DB::table('password_reset_tokens')->where('email', $email)->delete();
    }
}
