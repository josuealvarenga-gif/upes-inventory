<?php

namespace App\Services;

use App\Models\Client;
use App\Models\Item;
use App\Models\ItemSerial;
use App\Models\Project;

class GlobalSearchService
{
    public function search(string $query): array
    {
        $items = Item::query()
            ->where(fn ($q) => $q->where('name', 'ilike', "%{$query}%")
                ->orWhere('sku', 'ilike', "%{$query}%")
                ->orWhere('barcode', 'ilike', "%{$query}%"))
            ->limit(5)
            ->get(['id', 'sku', 'name', 'barcode']);

        $serials = ItemSerial::query()
            ->with('item:id,name')
            ->where('serial_number', 'ilike', "%{$query}%")
            ->limit(5)
            ->get(['id', 'item_id', 'serial_number']);

        $clients = Client::query()->where('name', 'ilike', "%{$query}%")->limit(5)->get(['id', 'name']);
        $projects = Project::query()->where('name', 'ilike', "%{$query}%")->limit(5)->get(['id', 'name']);

        return [
            'items' => $items->map(fn (Item $item) => [
                'id' => $item->id, 'label' => "{$item->sku} — {$item->name}", 'url' => "/dashboard/items?search={$item->sku}",
            ]),
            'serials' => $serials->map(fn (ItemSerial $serial) => [
                'id' => $serial->id, 'label' => "{$serial->serial_number} ({$serial->item?->name})", 'url' => '/dashboard/serials?search='.$serial->serial_number,
            ]),
            'clients' => $clients->map(fn (Client $client) => [
                'id' => $client->id, 'label' => $client->name, 'url' => '/dashboard/clients',
            ]),
            'projects' => $projects->map(fn (Project $project) => [
                'id' => $project->id, 'label' => $project->name, 'url' => '/dashboard/projects',
            ]),
        ];
    }
}
