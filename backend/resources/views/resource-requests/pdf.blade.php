<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Solicitud de salida - {{ $resourceRequest->id }}</title>
    <style>
        body {
            font-family: 'Helvetica', Arial, sans-serif;
            font-size: 11px;
            color: #1f2937;
            margin: 0;
            padding: 0;
        }

        .header {
            border-bottom: 2px solid #1f2937;
            padding-bottom: 10px;
            margin-bottom: 16px;
        }

        .header h1 {
            font-size: 18px;
            margin: 0 0 4px 0;
        }

        .header .meta {
            font-size: 10px;
            color: #4b5563;
        }

        .section {
            margin-bottom: 18px;
        }

        .section h2 {
            font-size: 13px;
            background-color: #f3f4f6;
            border-left: 4px solid #374151;
            padding: 4px 8px;
            margin: 0 0 6px 0;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        table th,
        table td {
            border: 1px solid #d1d5db;
            padding: 4px 6px;
            text-align: left;
            font-size: 10px;
        }

        table th {
            background-color: #e5e7eb;
        }

        .status {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 4px;
            font-weight: bold;
        }

        .status-aprobada { background-color: #d1fae5; color: #065f46; }
        .status-denegada { background-color: #fee2e2; color: #991b1b; }
        .status-pendiente { background-color: #fef3c7; color: #92400e; }

        .footer {
            margin-top: 20px;
            font-size: 9px;
            color: #9ca3af;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>UPES Inventory &mdash; Solicitud de salida</h1>
        <div class="meta">Solicitante: {{ $resourceRequest->user?->name }} ({{ $resourceRequest->user?->role?->label() }})</div>
        <div class="meta">Correo: {{ $resourceRequest->user?->email }} &middot; Teléfono: {{ $resourceRequest->user?->phone ?? '—' }}</div>
        <div class="meta">Fecha de solicitud: {{ $resourceRequest->created_at?->format('d/m/Y H:i') }}</div>
        <div class="meta">Generado el: {{ now()->format('d/m/Y H:i') }}</div>
    </div>

    <div class="section">
        <h2>Detalle de la solicitud</h2>
        <p><strong>Motivo:</strong> {{ $resourceRequest->reason }}</p>
        <p><strong>Estado:</strong> <span class="status status-{{ $resourceRequest->status?->value }}">{{ $resourceRequest->status?->label() }}</span></p>
    </div>

    <div class="section">
        <h2>Productos solicitados</h2>
        <table>
            <thead>
                <tr>
                    <th>SKU</th>
                    <th>Producto</th>
                    <th>Cantidad</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($resourceRequest->items as $line)
                    <tr>
                        <td>{{ $line->item?->sku }}</td>
                        <td>{{ $line->item?->name }}</td>
                        <td>{{ $line->quantity }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>

    <div class="section">
        <h2>Respuesta</h2>
        @if ($resourceRequest->responder)
            <p><strong>Respondido por:</strong> {{ $resourceRequest->responder->name }}</p>
            <p><strong>Fecha de respuesta:</strong> {{ $resourceRequest->responded_at?->format('d/m/Y H:i') }}</p>
            @if ($resourceRequest->admin_comment)
                <p><strong>Comentario:</strong> {{ $resourceRequest->admin_comment }}</p>
            @endif
        @else
            <p class="empty">Aún no ha sido respondida.</p>
        @endif
    </div>

    <div class="footer">
        UPES Inventory &mdash; Documento generado automáticamente.
    </div>
</body>
</html>
