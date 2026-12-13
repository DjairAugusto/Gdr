<?php

use App\Http\Controllers\AiSystemController;
use App\Http\Controllers\AuditController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InitiativeController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\MaturityController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\PapelController;
use App\Http\Controllers\PolicyController;
use App\Http\Controllers\QuestionnaireController;
use App\Http\Controllers\UserManagementController;
use App\Http\Middleware\EnsureActiveUser;
use Illuminate\Support\Facades\Route;


// Rota de onboarding.
Route::post('onboarding', [OnboardingController::class, 'store'])->name('onboarding.store');

// Catálogo de papéis (público).
Route::get('papeis', [PapelController::class, 'index'])->name('papeis.index');

// Autenticação (Sanctum).
Route::post('auth/login', [AuthController::class, 'login'])->name('auth.login');
Route::post('auth/invitations/accept', [InvitationController::class, 'accept'])->name('auth.invitations.accept');

Route::middleware(['auth:sanctum', EnsureActiveUser::class])->group(function () {
    Route::get('auth/me', [AuthController::class, 'me'])->name('auth.me');
    Route::post('auth/logout', [AuthController::class, 'logout'])->name('auth.logout');
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::get('maturity', [MaturityController::class, 'index'])->name('maturity.index');
    Route::post('maturity/assessments', [MaturityController::class, 'store'])->name('maturity.store');

    Route::get('initiatives', [InitiativeController::class, 'index'])->name('initiatives.index');
    Route::post('initiatives', [InitiativeController::class, 'store'])->name('initiatives.store');
    Route::patch('initiatives/{initiativeId}', [InitiativeController::class, 'update'])->name('initiatives.update');

    Route::get('questionnaires', [QuestionnaireController::class, 'index'])->name('questionnaires.index');
    Route::post('questionnaires', [QuestionnaireController::class, 'store'])->name('questionnaires.store');
    Route::put('questionnaires/{questionnaireId}', [QuestionnaireController::class, 'update'])->name('questionnaires.update');

    Route::get('catalog', [CatalogController::class, 'index'])->name('catalog.index');
    Route::post('areas', [CatalogController::class, 'storeArea'])->name('areas.store');
    Route::patch('areas/{areaId}', [CatalogController::class, 'updateArea'])->name('areas.update');
    Route::delete('areas/{areaId}', [CatalogController::class, 'destroyArea'])->name('areas.destroy');
    Route::post('domains', [CatalogController::class, 'storeDomain'])->name('domains.store');
    Route::patch('domains/{domainId}', [CatalogController::class, 'updateDomain'])->name('domains.update');
    Route::delete('domains/{domainId}', [CatalogController::class, 'destroyDomain'])->name('domains.destroy');
    Route::post('assets', [CatalogController::class, 'storeAsset'])->name('assets.store');
    Route::patch('assets/{assetId}', [CatalogController::class, 'updateAsset'])->name('assets.update');
    Route::delete('assets/{assetId}', [CatalogController::class, 'destroyAsset'])->name('assets.destroy');

    Route::get('policies', [PolicyController::class, 'index'])->name('policies.index');
    Route::post('policies', [PolicyController::class, 'store'])->name('policies.store');
    Route::patch('policies/{policyId}', [PolicyController::class, 'update'])->name('policies.update');
    Route::post('policies/{policyId}/send-review', [PolicyController::class, 'sendForReview'])->name('policies.send-review');
    Route::post('policies/{policyId}/approve', [PolicyController::class, 'approve'])->name('policies.approve');
    Route::post('policies/{policyId}/return', [PolicyController::class, 'returnForChanges'])->name('policies.return');
    Route::post('policies/{policyId}/new-version', [PolicyController::class, 'createVersion'])->name('policies.new-version');
    Route::get('policies/{policyId}/history', [PolicyController::class, 'history'])->name('policies.history');
    Route::get('policies/{policyId}/file', [PolicyController::class, 'download'])->name('policies.file');

    Route::get('ai-systems', [AiSystemController::class, 'index'])->name('ai-systems.index');
    Route::post('ai-systems', [AiSystemController::class, 'store'])->name('ai-systems.store');
    Route::patch('ai-systems/{systemId}', [AiSystemController::class, 'update'])->name('ai-systems.update');
    Route::delete('ai-systems/{systemId}', [AiSystemController::class, 'destroy'])->name('ai-systems.destroy');

    Route::get('audit', [AuditController::class, 'index'])->name('audit.index');
    Route::get('users', [UserManagementController::class, 'index'])->name('users.index');
    Route::post('users/invitations', [UserManagementController::class, 'invite'])->name('users.invite');
    Route::patch('users/{userId}', [UserManagementController::class, 'update'])->name('users.update');
});
