<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Restablece tu contraseña</title>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;">
                    <tr>
                        <td style="padding:32px;">
                            <h1 style="font-size:18px;color:#111827;margin:0 0 16px 0;">UPES Inventory</h1>
                            <p style="font-size:14px;color:#374151;line-height:1.5;">Hola {{ $userName }},</p>
                            <p style="font-size:14px;color:#374151;line-height:1.5;">
                                Recibimos una solicitud para restablecer tu contraseña. Haz clic en el botón de abajo para elegir una nueva. Este enlace vence en 60 minutos.
                            </p>
                            <p style="text-align:center;margin:28px 0;">
                                <a href="{{ $resetUrl }}" style="background-color:#2563eb;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:600;display:inline-block;">
                                    Restablecer contraseña
                                </a>
                            </p>
                            <p style="font-size:12px;color:#9ca3af;line-height:1.5;">
                                Si no solicitaste este cambio, puedes ignorar este correo — tu contraseña seguirá siendo la misma.
                            </p>
                            <p style="font-size:12px;color:#9ca3af;word-break:break-all;">{{ $resetUrl }}</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
