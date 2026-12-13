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
    Route::get('dashboard', DashboardController::class)->middleware('role.permission:dashboard.view')->name('dashboard');

    Route::get('maturity', [MaturityController::class, 'index'])->middleware('role.permission:maturity.view')->name('maturity.index');
    Route::post('maturity/assessments', [MaturityController::class, 'store'])->middleware('role.permission:maturity.manage')->name('maturity.store');

    Route::get('initiatives', [InitiativeController::class, 'index'])->middleware('role.permission:initiatives.view')->name('initiatives.index');
    Route::post('initiatives', [InitiativeController::class, 'store'])->middleware('role.permission:initiatives.manage')->name('initiatives.store');
    Route::patch('initiatives/{initiativeId}', [InitiativeController::class, 'update'])->middleware('role.permission:initiatives.manage')->name('initiatives.update');

    Route::get('questionnaires', [QuestionnaireController::class, 'index'])->middleware('role.permission:questionnaires.view')->name('questionnaires.index');
    Route::post('questionnaires', [QuestionnaireController::class, 'store'])->middleware('role.permission:questionnaires.manage')->name('questionnaires.store');
    Route::put('questionnaires/{questionnaireId}', [QuestionnaireController::class, 'update'])->middleware('role.permission:questionnaires.manage')->name('questionnaires.update');

    Route::get('catalog', [CatalogController::class, 'index'])->middleware('role.permission:structure.view')->name('catalog.index');
    Route::post('areas', [CatalogController::class, 'storeArea'])->middleware('role.permission:areas.manage')->name('areas.store');
    Route::patch('areas/{areaId}', [CatalogController::class, 'updateArea'])->middleware('role.permission:areas.manage')->name('areas.update');
    Route::delete('areas/{areaId}', [CatalogController::class, 'destroyArea'])->middleware('role.permission:areas.manage')->name('areas.destroy');
    Route::post('domains', [CatalogController::class, 'storeDomain'])->middleware('role.permission:domains.manage')->name('domains.store');
    Route::patch('domains/{domainId}', [CatalogController::class, 'updateDomain'])->middleware('role.permission:domains.manage')->name('domains.update');
    Route::delete('domains/{domainId}', [CatalogController::class, 'destroyDomain'])->middleware('role.permission:domains.manage')->name('domains.destroy');
    Route::post('assets', [CatalogController::class, 'storeAsset'])->middleware('role.permission:assets.manage')->name('assets.store');
    Route::patch('assets/{assetId}', [CatalogController::class, 'updateAsset'])->middleware('role.permission:assets.manage')->name('assets.update');
    Route::delete('assets/{assetId}', [CatalogController::class, 'destroyAsset'])->middleware('role.permission:assets.manage')->name('assets.destroy');

    Route::get('policies', [PolicyController::class, 'index'])->middleware('role.permission:policies.view')->name('policies.index');
    Route::post('policies', [PolicyController::class, 'store'])->middleware('role.permission:policies.manage')->name('policies.store');
    Route::patch('policies/{policyId}', [PolicyController::class, 'update'])->middleware('role.permission:policies.manage')->name('policies.update');
    Route::post('policies/{policyId}/send-review', [PolicyController::class, 'sendForReview'])->middleware('role.permission:policies.manage')->name('policies.send-review');
    Route::post('policies/{policyId}/approve', [PolicyController::class, 'approve'])->middleware('role.permission:policies.review')->name('policies.approve');
    Route::post('policies/{policyId}/return', [PolicyController::class, 'returnForChanges'])->middleware('role.permission:policies.review')->name('policies.return');
    Route::post('policies/{policyId}/new-version', [PolicyController::class, 'createVersion'])->middleware('role.permission:policies.manage')->name('policies.new-version');
    Route::get('policies/{policyId}/history', [PolicyController::class, 'history'])->middleware('role.permission:policies.view')->name('policies.history');
    Route::get('policies/{policyId}/file', [PolicyController::class, 'download'])->middleware('role.permission:policies.view')->name('policies.file');

    Route::get('ai-systems', [AiSystemController::class, 'index'])->middleware('role.permission:ai-systems.view')->name('ai-systems.index');
    Route::post('ai-systems', [AiSystemController::class, 'store'])->middleware('role.permission:ai-systems.manage')->name('ai-systems.store');
    Route::patch('ai-systems/{systemId}', [AiSystemController::class, 'update'])->middleware('role.permission:ai-systems.manage')->name('ai-systems.update');
    Route::delete('ai-systems/{systemId}', [AiSystemController::class, 'destroy'])->middleware('role.permission:ai-systems.manage')->name('ai-systems.destroy');

    Route::get('audit', [AuditController::class, 'index'])->middleware('role.permission:audit.view')->name('audit.index');
    Route::get('users', [UserManagementController::class, 'index'])->middleware('role.permission:users.view')->name('users.index');
    Route::post('users/invitations', [UserManagementController::class, 'invite'])->middleware('role.permission:users.manage')->name('users.invite');
    Route::patch('users/{userId}', [UserManagementController::class, 'update'])->middleware('role.permission:users.manage')->name('users.update');
});
