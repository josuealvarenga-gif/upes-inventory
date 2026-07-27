<?php

namespace Database\Seeders;

use App\Enums\RoleEnum;
use App\Models\Category;
use App\Models\Item;
use App\Models\Location;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->seedUsers();
        $this->seedCatalog();
        $this->call(PermissionSeeder::class);
        $this->call(ProductCatalogSeeder::class);
    }

    private function seedUsers(): void
    {
        // Only ever seed the sample accounts into a genuinely empty table —
        // once any user exists (including just the one surviving account
        // after an intentional cleanup), never recreate the deleted defaults
        // on the next deploy/restart. firstOrCreate() below would otherwise
        // silently resurrect admin/editor/viewer/bodeguero every time this
        // seeder reruns, undoing whoever cleaned them up on purpose.
        if (User::query()->exists()) {
            return;
        }

        User::query()->firstOrCreate(
            ['email' => 'admin@upes.edu.sv'],
            [
                'name' => 'Administrador UPES',
                'password' => Hash::make('Admin123!'),
                'role' => RoleEnum::ADMIN->value,
                'is_active' => true,
            ]
        );

        User::query()->firstOrCreate(
            ['email' => 'editor@upes.edu.sv'],
            [
                'name' => 'Editor UPES',
                'password' => Hash::make('Editor123!'),
                'role' => RoleEnum::EDITOR->value,
                'is_active' => true,
            ]
        );

        User::query()->firstOrCreate(
            ['email' => 'viewer@upes.edu.sv'],
            [
                'name' => 'Visualizador UPES',
                'password' => Hash::make('Viewer123!'),
                'role' => RoleEnum::VIEWER->value,
                'is_active' => true,
            ]
        );

        User::query()->firstOrCreate(
            ['email' => 'bodeguero@upes.edu.sv'],
            [
                'name' => 'Bodeguero UPES',
                'password' => Hash::make('Bodega123!'),
                'role' => RoleEnum::BODEGUERO->value,
                'is_active' => true,
            ]
        );
    }

    private function seedCatalog(): void
    {
        if (Category::query()->count() > 0) {
            return;
        }

        $categories = collect(['Electrónica', 'Mobiliario', 'Papelería', 'Laboratorio', 'Limpieza'])
            ->map(fn (string $name) => Category::create([
                'name' => $name,
                'description' => "Artículos de la categoría {$name}",
            ]));

        $locations = collect(['Bodega Central', 'Laboratorio 1', 'Laboratorio 2', 'Almacén Administrativo'])
            ->map(fn (string $name) => Location::create([
                'name' => $name,
                'description' => "Ubicación física: {$name}",
            ]));

        $suppliers = Supplier::factory()->count(5)->create();

        Item::factory()
            ->count(30)
            ->create([
                'category_id' => fn () => $categories->random()->id,
                'location_id' => fn () => $locations->random()->id,
                'supplier_id' => fn () => $suppliers->random()->id,
            ]);
    }
}
