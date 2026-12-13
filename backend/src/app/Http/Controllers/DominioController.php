<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreDominioRequest;
use App\Http\Requests\UpdateDominioRequest;
use App\Models\Dominio;
use Illuminate\Http\JsonResponse;

class DominioController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        return response()->json(Dominio::all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreDominioRequest $request): JsonResponse
    {
        $dominio = Dominio::create($request->validated());

        return response()->json($dominio, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Dominio $dominio): JsonResponse
    {
        return response()->json($dominio);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateDominioRequest $request, Dominio $dominio): JsonResponse
    {
        $dominio->update($request->validated());

        return response()->json($dominio);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Dominio $dominio): JsonResponse
    {
        $dominio->delete();

        return response()->json(null, 204);
    }
}
