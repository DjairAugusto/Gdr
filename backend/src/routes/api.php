<?php

use App\Http\Controllers\AreaController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\DominioController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\OrganizacaoController;
use App\Http\Controllers\PapelController;
use Illuminate\Support\Facades\Route;


// Rota de onboarding.
Route::post('onboarding', [OnboardingController::class, 'store'])->name('onboarding.store');

// Catálogo de papéis (público).
Route::get('papeis', [PapelController::class, 'index'])->name('papeis.index');

// Autenticação (Sanctum).
Route::post('auth/login', [AuthController::class, 'login'])->name('auth.login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('auth/me', [AuthController::class, 'me'])->name('auth.me');
    Route::post('auth/logout', [AuthController::class, 'logout'])->name('auth.logout');
});
