<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Support\RolePermissions;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

abstract class Controller
{
    protected function organizationId(Request $request): int
    {
        $organizationId = $request->user()?->organizacao_id;

        abort_unless($organizationId, 403, 'O usuário não está associado a uma organização.');

        return (int) $organizationId;
    }

    protected function restrictToAssignedArea(Builder $query, User $user, string $column = 'area_id'): Builder
    {
        if (RolePermissions::isAreaScoped($user)) {
            $query->where($column, $user->area_id ?? 0);
        }

        return $query;
    }

    protected function assertAreaAccess(Request $request, int $areaId): void
    {
        $user = $request->user();

        abort_unless(
            $user instanceof User && RolePermissions::canAccessArea($user, $areaId),
            403,
            'Seu perfil só pode acessar a área atribuída.',
        );
    }

    protected function recordAudit(
        User $user,
        string $action,
        string $category,
        string $resource,
        ?int $resourceId,
        string $description,
    ): void {
        \App\Models\EventoAuditoria::record(
            $user,
            $action,
            $category,
            $resource,
            $resourceId,
            $description,
        );
    }
}
