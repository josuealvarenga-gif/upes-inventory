<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Label\BatchLabelRequest;
use App\Services\LabelService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

class LabelController extends Controller
{
    public function __construct(private readonly LabelService $labels)
    {
    }

    public function serialQrCode(string $itemSerial): Response
    {
        return response($this->labels->qrCodeForSerial($itemSerial), 200)->header('Content-Type', 'image/png');
    }

    public function serialBarcode(string $itemSerial): Response
    {
        return response($this->labels->barcodeForSerial($itemSerial), 200)->header('Content-Type', 'image/png');
    }

    public function lotQrCode(string $itemLot): Response
    {
        return response($this->labels->qrCodeForLot($itemLot), 200)->header('Content-Type', 'image/png');
    }

    public function lotBarcode(string $itemLot): Response
    {
        return response($this->labels->barcodeForLot($itemLot), 200)->header('Content-Type', 'image/png');
    }

    public function resolveProductCode(string $code): JsonResponse
    {
        return response()->json($this->labels->resolveProductCode($code));
    }

    public function productQrCode(string $code): Response
    {
        return response($this->labels->qrCodeForProductCode($code), 200)->header('Content-Type', 'image/png');
    }

    public function productBarcode(string $code): Response
    {
        return response($this->labels->barcodeForProductCode($code), 200)->header('Content-Type', 'image/png');
    }

    public function batch(BatchLabelRequest $request): JsonResponse
    {
        $labels = collect($request->validated('items'))->map(function (array $item): array {
            $bytes = match ([$item['type'], $item['format']]) {
                ['serial', 'qrcode'] => $this->labels->qrCodeForSerial($item['id']),
                ['serial', 'barcode'] => $this->labels->barcodeForSerial($item['id']),
                ['lot', 'qrcode'] => $this->labels->qrCodeForLot($item['id']),
                ['lot', 'barcode'] => $this->labels->barcodeForLot($item['id']),
            };

            return [
                'type' => $item['type'],
                'id' => $item['id'],
                'format' => $item['format'],
                'data_uri' => 'data:image/png;base64,'.base64_encode($bytes),
            ];
        });

        return response()->json(['labels' => $labels->values()]);
    }
}
