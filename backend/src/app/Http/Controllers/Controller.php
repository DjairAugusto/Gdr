<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;

abstract class Controller
{
    protected function organizationId(Request $request): int
    {
        $organizationId = $request->user()?->organizacao_id;

        abort_unless($organizationId, 403, 'O usuário não está associado a uma organização.');

        return (int) $organizationId;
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
