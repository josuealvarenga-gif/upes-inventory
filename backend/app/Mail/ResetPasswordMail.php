<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class ResetPasswordMail extends Mailable implements ShouldQueue
{
    use Queueable;
    use SerializesModels;

    public function __construct(
        public readonly string $userName,
        public readonly string $resetUrl,
    ) {
    }

    public function build(): self
    {
        return $this->subject('Restablece tu contraseña — UPES Inventory')
            ->view('emails.reset-password')
            ->with([
                'userName' => $this->userName,
                'resetUrl' => $this->resetUrl,
            ]);
    }
}
