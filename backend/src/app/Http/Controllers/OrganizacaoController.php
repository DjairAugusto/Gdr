<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreOrganizacaoRequest;
use App\Http\Requests\UpdateOrganizacaoRequest;
use App\Models\Organizacao;
use Illuminate\Http\JsonResponse;

class OrganizacaoController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        return response()->json(Organizacao::all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreOrganizacaoRequest $request): JsonResponse
    {
        $organizacao = Organizacao::create($request->validated());

        return response()->json($organizacao, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Organizacao $organizacao): JsonResponse
    {
        return response()->json($organizacao);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateOrganizacaoRequest $request, Organizacao $organizacao): JsonResponse
    {
        $organizacao->update($request->validated());

        return response()->json($organizacao);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Organizacao $organizacao): JsonResponse
    {
        $organizacao->delete();

        return response()->json(null, 204);
    }
}
