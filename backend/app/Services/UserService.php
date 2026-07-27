<?php

namespace App\Services;

use App\Enums\OperationalRoleEnum;
use App\Enums\RoleEnum;
use App\Exceptions\ConflictException;
use App\Models\Technician;
use App\Models\User;
use App\Repositories\Contracts\UserRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class UserService
{
    public function __construct(private readonly UserRepositoryInterface $users)
    {
    }

    public function paginate(int $perPage, array $filters): LengthAwarePaginator
    {
        return $this->users->paginate($perPage, $filters);
    }

    public function find(string $id): User
    {
        return $this->users->findOrFail($id);
    }

    public function create(array $data, User $actingUser): User
    {
        $this->assertCanAssignRole($data['role'] ?? null, $actingUser);

        $crewId = $data['crew_id'] ?? null;
        unset($data['crew_id']);

        $data['password'] = Hash::make($data['password']);

        $user = $this->users->create($data)->refresh();

        $this->syncOperationalProfile($user, $crewId, true);

        return $user->refresh()->load('technician');
    }

    public function update(string $id, array $data, User $actingUser): User
    {
        $target = $this->users->findOrFail($id);

        if (array_key_exists('role', $data)) {
            $this->assertCanAssignRole($data['role'], $actingUser);
        }

        $crewIdProvided = array_key_exists('crew_id', $data);
        $crewId = $data['crew_id'] ?? null;
        unset($data['crew_id']);

        // Only a super_admin may modify an existing super_admin account — a
        // regular admin can't demote or edit their way around one.
        if ($target->role === RoleEnum::SUPER_ADMIN && ! $actingUser->isSuperAdmin()) {
            throw new AccessDeniedHttpException('Solo un Super Administrador puede modificar a otro Super Administrador.');
        }

        if (
            $target->role === RoleEnum::SUPER_ADMIN
            && ($data['role'] ?? RoleEnum::SUPER_ADMIN->value) !== RoleEnum::SUPER_ADMIN->value
            && $this->users->countByRole(RoleEnum::SUPER_ADMIN->value) <= 1
        ) {
            throw new ConflictException('No se puede quitar el rol de Super Administrador al último que existe.');
        }

        if (array_key_exists('password', $data)) {
            if (blank($data['password'])) {
                unset($data['password']);
            } else {
                $data['password'] = Hash::make($data['password']);
            }
        }

        $updated = $this->users->update($id, $data);

        $this->syncOperationalProfile($updated, $crewId, $crewIdProvided);

        return $updated->refresh()->load('technician');
    }

    public function delete(string $id, string $currentUserId): void
    {
        if ($id === $currentUserId) {
            throw new ConflictException('No puedes eliminar tu propio usuario.');
        }

        $user = $this->users->findOrFail($id);

        if ($user->role === RoleEnum::ADMIN && $this->users->countByRole(RoleEnum::ADMIN->value) <= 1) {
            throw new ConflictException('No se puede eliminar al último administrador del sistema.');
        }

        if ($user->role === RoleEnum::SUPER_ADMIN && $this->users->countByRole(RoleEnum::SUPER_ADMIN->value) <= 1) {
            throw new ConflictException('No se puede eliminar al último Super Administrador del sistema.');
        }

        $this->users->delete($id);
    }

    public function updatePhoto(string $id, UploadedFile $photo, User $actingUser): User
    {
        $target = $this->users->findOrFail($id);
        $this->assertCanManagePhoto($target, $actingUser);

        if ($target->profile_photo_path) {
            Storage::disk('public')->delete($target->profile_photo_path);
        }

        $path = Storage::disk('public')->putFile('profile-photos/'.$target->id, $photo);
        $target->update(['profile_photo_path' => $path]);

        return $target->refresh();
    }

    public function removePhoto(string $id, User $actingUser): User
    {
        $target = $this->users->findOrFail($id);
        $this->assertCanManagePhoto($target, $actingUser);

        if ($target->profile_photo_path) {
            Storage::disk('public')->delete($target->profile_photo_path);
            $target->update(['profile_photo_path' => null]);
        }

        return $target->refresh();
    }

    /**
     * A user always manages their own photo; managing someone else's requires
     * admin-level access (the same authority that can edit users generally).
     */
    private function assertCanManagePhoto(User $target, User $actingUser): void
    {
        if ($target->id === $actingUser->id || $actingUser->isAdmin()) {
            return;
        }

        throw new AccessDeniedHttpException('No tiene permiso para modificar la foto de este usuario.');
    }

    /**
     * Only an existing super_admin may grant the super_admin role to anyone
     * (including themselves creating another one) — a regular admin can't
     * self-elevate or hand it out.
     */
    private function assertCanAssignRole(?string $role, User $actingUser): void
    {
        if ($role === RoleEnum::SUPER_ADMIN->value && ! $actingUser->isSuperAdmin()) {
            throw new AccessDeniedHttpException('Solo un Super Administrador puede asignar este rol.');
        }
    }

    /**
     * Keeps the technicians table (the shared "operational person" record that
     * Crews and Vehicles already key off of) in sync with the user's
     * sub-rol operativo, instead of requiring it to be registered separately.
     *
     * - tecnico/miembro_cuadrilla/conductor + active user → technician exists,
     *   active, with name/phone mirrored from the user (never duplicated by hand).
     * - role removed, or user deactivated → technician is deactivated (kept,
     *   so past movements/transfers still show its name), never deleted.
     */
    private function syncOperationalProfile(User $user, ?string $crewId, bool $crewIdProvided): void
    {
        $needsTechnician = $user->operational_role !== null
            && in_array($user->operational_role->value, OperationalRoleEnum::technicianLinkedValues(), true)
            && $user->is_active;

        $technician = $user->technician ?? Technician::query()->where('user_id', $user->id)->first();

        if ($needsTechnician) {
            $attributes = [
                'name' => $user->name,
                'phone' => $user->phone,
                'is_active' => true,
            ];

            if ($crewIdProvided) {
                $attributes['crew_id'] = $crewId;
            }

            if ($technician) {
                $technician->update($attributes);
            } else {
                Technician::create($attributes + ['user_id' => $user->id, 'crew_id' => $crewIdProvided ? $crewId : null]);
            }

            return;
        }

        if ($technician && $technician->is_active) {
            $technician->update(['is_active' => false]);
        }
    }
}
