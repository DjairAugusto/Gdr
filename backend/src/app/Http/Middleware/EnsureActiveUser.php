<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveUser
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->ativo) {
            return response()->json(['message' => 'O acesso deste usuário está desativado.'], 403);
        }

        return $next($request);
    }
}
