<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Item;
use App\Models\Location;
use App\Models\Supplier;
use Illuminate\Database\Eloquent\Factories\Factory;

class ItemFactory extends Factory
{
    protected $model = Item::class;

    public function definition(): array
    {
        $quantity = $this->faker->numberBetween(0, 200);

        return [
            'sku' => strtoupper($this->faker->unique()->bothify('SKU-####??')),
            'name' => $this->faker->words(3, true),
            'description' => $this->faker->sentence(),
            'category_id' => Category::query()->inRandomOrder()->value('id'),
            'location_id' => Location::query()->inRandomOrder()->value('id'),
            'supplier_id' => Supplier::query()->inRandomOrder()->value('id'),
            'unit' => $this->faker->randomElement(['unidad', 'caja', 'paquete', 'litro', 'kg']),
            'quantity' => $quantity,
            'min_stock' => $this->faker->numberBetween(5, 30),
            'unit_price' => $this->faker->randomFloat(2, 1, 500),
            'is_active' => true,
        ];
    }
}
