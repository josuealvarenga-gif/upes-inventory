<?php

namespace App\Services;

use App\Models\Item;
use App\Models\ItemLot;
use App\Models\ItemSerial;
use Endroid\QrCode\QrCode;
use Endroid\QrCode\Writer\PngWriter;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Picqer\Barcode\BarcodeGeneratorPNG;

class LabelService
{
    public function qrCodeForSerial(string $serialId): string
    {
        $serial = ItemSerial::findOrFail($serialId);

        return $this->qrCodeForText($serial->serial_number);
    }

    public function barcodeForSerial(string $serialId): string
    {
        $serial = ItemSerial::findOrFail($serialId);

        return $this->barcodeForText($serial->serial_number);
    }

    public function qrCodeForLot(string $lotId): string
    {
        $lot = ItemLot::findOrFail($lotId);

        return $this->qrCodeForText($lot->lot_code);
    }

    public function barcodeForLot(string $lotId): string
    {
        $lot = ItemLot::findOrFail($lotId);

        return $this->barcodeForText($lot->lot_code);
    }

    public function qrCodeForText(string $text): string
    {
        $qrCode = new QrCode(data: $text, size: 300, margin: 10);
        $writer = new PngWriter();

        return $writer->write($qrCode)->getString();
    }

    public function barcodeForText(string $text): string
    {
        $generator = new BarcodeGeneratorPNG();

        return $generator->getBarcode($text, $generator::TYPE_CODE_128);
    }

    /**
     * Resolves a free-typed/scanned code (SKU, serial number, or lot code) to whichever
     * entity it belongs to. Checked in this order because it's the natural specificity
     * gradient: a serial or lot code is unique to one physical unit, a SKU identifies
     * the whole product line.
     *
     * @return array{type: string, id: string, code: string, label: string}
     */
    public function resolveProductCode(string $code): array
    {
        $serial = ItemSerial::with('item')->where('serial_number', $code)->first();
        if ($serial) {
            return [
                'type' => 'serial',
                'id' => $serial->id,
                'code' => $serial->serial_number,
                'label' => trim(($serial->item?->name ?? 'Artículo').' — S/N '.$serial->serial_number),
            ];
        }

        $lot = ItemLot::with('item')->where('lot_code', $code)->first();
        if ($lot) {
            return [
                'type' => 'lot',
                'id' => $lot->id,
                'code' => $lot->lot_code,
                'label' => trim(($lot->item?->name ?? 'Artículo').' — Lote '.$lot->lot_code),
            ];
        }

        $item = Item::where('sku', $code)->orWhere('barcode', $code)->first();
        if ($item) {
            return [
                'type' => 'item',
                'id' => $item->id,
                'code' => $item->sku,
                'label' => trim($item->name.' — SKU '.$item->sku),
            ];
        }

        throw new ModelNotFoundException("No se encontró ningún producto, serie o lote con el código «{$code}».");
    }

    public function qrCodeForProductCode(string $code): string
    {
        return $this->qrCodeForText($this->resolveProductCode($code)['code']);
    }

    public function barcodeForProductCode(string $code): string
    {
        return $this->barcodeForText($this->resolveProductCode($code)['code']);
    }
}
