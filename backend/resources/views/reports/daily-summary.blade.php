<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Resumen diario - {{ $date }}</title>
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

        .empty {
            font-style: italic;
            color: #6b7280;
            font-size: 10px;
            padding: 4px 0;
        }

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
        <h1>UPES Inventory &mdash; Resumen diario</h1>
        <div class="meta">Fecha del resumen: {{ $dateLabel }}</div>
        <div class="meta">Generado el: {{ $generatedAt }}</div>
    </div>

    <div class="section">
        <h2>Entradas del día</h2>
        @if (count($entries) > 0)
            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Proveedor</th>
                        <th>Cantidad</th>
                        <th>Precio unitario</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($entries as $entry)
                        <tr>
                            <td>{{ $entry['product'] }}</td>
                            <td>{{ $entry['supplier'] }}</td>
                            <td>{{ $entry['quantity'] }}</td>
                            <td>{{ isset($entry['unitPrice']) ? number_format((float) $entry['unitPrice'], 2) : '—' }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <p class="empty">Sin movimientos registrados.</p>
        @endif
    </div>

    <div class="section">
        <h2>Salidas del día</h2>
        @if (count($exits) > 0)
            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Cuadrilla/Responsable</th>
                        <th>Cantidad</th>
                        <th>Destino</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($exits as $exit)
                        <tr>
                            <td>{{ $exit['product'] }}</td>
                            <td>{{ $exit['responsible'] }}</td>
                            <td>{{ $exit['quantity'] }}</td>
                            <td>{{ $exit['destination'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <p class="empty">Sin movimientos registrados.</p>
        @endif
    </div>

    <div class="section">
        <h2>Devoluciones del día</h2>
        @if (count($returns) > 0)
            <table>
                <thead>
                    <tr>
                        <th>Producto</th>
                        <th>Origen</th>
                        <th>Cantidad</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($returns as $return)
                        <tr>
                            <td>{{ $return['product'] }}</td>
                            <td>{{ $return['origin'] }}</td>
                            <td>{{ $return['quantity'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <p class="empty">Sin movimientos registrados.</p>
        @endif
    </div>

    <div class="section">
        <h2>Visitas completadas</h2>
        @if (count($completedVisits) > 0)
            <table>
                <thead>
                    <tr>
                        <th>Técnico</th>
                        <th>Cliente</th>
                        <th>Dirección</th>
                        <th>Hora</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($completedVisits as $visit)
                        <tr>
                            <td>{{ $visit['technician'] }}</td>
                            <td>{{ $visit['client'] }}</td>
                            <td>{{ $visit['address'] }}</td>
                            <td>{{ $visit['time'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <p class="empty">Sin datos.</p>
        @endif
    </div>

    <div class="section">
        <h2>Visitas pendientes/programadas (no completadas)</h2>
        @if (count($pendingVisits) > 0)
            <table>
                <thead>
                    <tr>
                        <th>Técnico</th>
                        <th>Cliente</th>
                        <th>Dirección</th>
                        <th>Motivo</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($pendingVisits as $visit)
                        <tr>
                            <td>{{ $visit['technician'] }}</td>
                            <td>{{ $visit['client'] }}</td>
                            <td>{{ $visit['address'] }}</td>
                            <td>{{ $visit['reason'] }}</td>
                            <td>{{ $visit['status'] }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        @else
            <p class="empty">Sin datos.</p>
        @endif
    </div>

    <div class="footer">
        UPES Inventory &mdash; Documento generado automáticamente.
    </div>
</body>
</html>
