<?php

namespace App\Support;

use App\Models\User;

final class RolePermissions
{
    public const DASHBOARD_VIEW = 'dashboard.view';
    public const STRUCTURE_VIEW = 'structure.view';
    public const AREAS_MANAGE = 'areas.manage';
    public const DOMAINS_MANAGE = 'domains.manage';
    public const ASSETS_MANAGE = 'assets.manage';
    public const MATURITY_VIEW = 'maturity.view';
    public const MATURITY_MANAGE = 'maturity.manage';
    public const INITIATIVES_VIEW = 'initiatives.view';
    public const INITIATIVES_MANAGE = 'initiatives.manage';
    public const POLICIES_VIEW = 'policies.view';
    public const POLICIES_MANAGE = 'policies.manage';
    public const POLICIES_REVIEW = 'policies.review';
    public const AI_SYSTEMS_VIEW = 'ai-systems.view';
    public const AI_SYSTEMS_MANAGE = 'ai-systems.manage';
    public const AUDIT_VIEW = 'audit.view';
    public const USERS_VIEW = 'users.view';
    public const USERS_MANAGE = 'users.manage';
    public const QUESTIONNAIRES_VIEW = 'questionnaires.view';
    public const QUESTIONNAIRES_MANAGE = 'questionnaires.manage';

    private const ALL_PERMISSIONS = [
        self::DASHBOARD_VIEW,
        self::STRUCTURE_VIEW,
        self::AREAS_MANAGE,
        self::DOMAINS_MANAGE,
        self::ASSETS_MANAGE,
        self::MATURITY_VIEW,
        self::MATURITY_MANAGE,
        self::INITIATIVES_VIEW,
        self::INITIATIVES_MANAGE,
        self::POLICIES_VIEW,
        self::POLICIES_MANAGE,
        self::POLICIES_REVIEW,
        self::AI_SYSTEMS_VIEW,
        self::AI_SYSTEMS_MANAGE,
        self::AUDIT_VIEW,
        self::USERS_VIEW,
        self::USERS_MANAGE,
        self::QUESTIONNAIRES_VIEW,
        self::QUESTIONNAIRES_MANAGE,
    ];

    private const ROLE_PERMISSIONS = [
        'CDO / Comitê de Governança' => self::ALL_PERMISSIONS,
        'Data Owner / Data Steward' => [
            self::DASHBOARD_VIEW,
            self::STRUCTURE_VIEW,
            self::DOMAINS_MANAGE,
            self::ASSETS_MANAGE,
            self::MATURITY_VIEW,
            self::MATURITY_MANAGE,
            self::INITIATIVES_VIEW,
            self::INITIATIVES_MANAGE,
            self::POLICIES_VIEW,
            self::AI_SYSTEMS_VIEW,
            self::QUESTIONNAIRES_VIEW,
            self::QUESTIONNAIRES_MANAGE,
        ],
        'DPO / Compliance' => [
            self::DASHBOARD_VIEW,
            self::STRUCTURE_VIEW,
            self::MATURITY_VIEW,
            self::INITIATIVES_VIEW,
            self::POLICIES_VIEW,
            self::POLICIES_MANAGE,
            self::POLICIES_REVIEW,
            self::AI_SYSTEMS_VIEW,
            self::AI_SYSTEMS_MANAGE,
            self::AUDIT_VIEW,
            self::QUESTIONNAIRES_VIEW,
        ],
        'Engenharia/Ciência de Dados' => [
            self::DASHBOARD_VIEW,
            self::STRUCTURE_VIEW,
            self::ASSETS_MANAGE,
            self::MATURITY_VIEW,
            self::INITIATIVES_VIEW,
            self::INITIATIVES_MANAGE,
            self::AI_SYSTEMS_VIEW,
            self::AI_SYSTEMS_MANAGE,
        ],
        'Qualidade/TI' => [
            self::DASHBOARD_VIEW,
            self::STRUCTURE_VIEW,
            self::ASSETS_MANAGE,
            self::MATURITY_VIEW,
            self::MATURITY_MANAGE,
            self::INITIATIVES_VIEW,
            self::INITIATIVES_MANAGE,
            self::POLICIES_VIEW,
            self::AI_SYSTEMS_VIEW,
            self::QUESTIONNAIRES_VIEW,
            self::QUESTIONNAIRES_MANAGE,
        ],
        'Auditoria' => [
            self::DASHBOARD_VIEW,
            self::STRUCTURE_VIEW,
            self::MATURITY_VIEW,
            self::INITIATIVES_VIEW,
            self::POLICIES_VIEW,
            self::AI_SYSTEMS_VIEW,
            self::AUDIT_VIEW,
            self::QUESTIONNAIRES_VIEW,
        ],
        'Visitante' => [
            self::DASHBOARD_VIEW,
        ],
    ];

    private const AREA_SCOPED_ROLES = [
        'Data Owner / Data Steward',
        'Engenharia/Ciência de Dados',
        'Qualidade/TI',
    ];

    public static function permissionsFor(User $user): array
    {
        return self::ROLE_PERMISSIONS[$user->papel?->nome ?? ''] ?? [];
    }

    public static function allows(User $user, string $permission): bool
    {
        return in_array($permission, self::permissionsFor($user), true);
    }

    public static function isAreaScoped(User $user): bool
    {
        return in_array($user->papel?->nome, self::AREA_SCOPED_ROLES, true);
    }

    public static function canAccessArea(User $user, int $areaId): bool
    {
        return ! self::isAreaScoped($user)
            || ($user->area_id !== null && (int) $user->area_id === $areaId);
    }
}
