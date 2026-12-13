<?php

namespace App\Http\Controllers;

use App\Models\Papel;
use Illuminate\Http\JsonResponse;

class PapelController extends Controller
{
    /**
     * Retorna todos os papéis cadastrados (id e nome).
     */
    public function index(): JsonResponse
    {
        return response()->json(
            Papel::orderBy('nome')->get(['id', 'nome'])
        );
    }
}