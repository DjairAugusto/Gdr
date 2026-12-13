<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Support\RolePermissions;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureRolePermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        abort_unless(
            $user instanceof User && RolePermissions::allows($user, $permission),
            403,
            'Seu perfil não tem permissão para realizar esta ação.',
        );

        return $next($request);
    }
}
