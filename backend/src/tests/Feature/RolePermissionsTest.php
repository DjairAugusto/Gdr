<?php

namespace Tests\Feature;

use App\Models\Area;
use App\Models\Papel;
use App\Models\User;
use App\Support\RolePermissions;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RolePermissionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_permissions_match_the_seven_seeded_roles(): void
    {
        $cdo = $this->userWithRole('CDO / Comitê de Governança');
        $owner = $this->userWithRole('Data Owner / Data Steward');
        $dpo = $this->userWithRole('DPO / Compliance');
        $engineering = $this->userWithRole('Engenharia/Ciência de Dados');
        $quality = $this->userWithRole('Qualidade/TI');
        $auditor = $this->userWithRole('Auditoria');
        $visitor = $this->userWithRole('Visitante');
        $unknown = $this->userWithRole('Perfil desconhecido');

        $this->assertTrue(RolePermissions::allows($cdo, RolePermissions::USERS_MANAGE));
        $this->assertTrue(RolePermissions::allows($owner, RolePermissions::DOMAINS_MANAGE));
        $this->assertFalse(RolePermissions::allows($owner, RolePermissions::POLICIES_MANAGE));
        $this->assertTrue(RolePermissions::allows($dpo, RolePermissions::POLICIES_REVIEW));
        $this->assertFalse(RolePermissions::allows($dpo, RolePermissions::ASSETS_MANAGE));
        $this->assertTrue(RolePermissions::allows($engineering, RolePermissions::AI_SYSTEMS_MANAGE));
        $this->assertFalse(RolePermissions::allows($engineering, RolePermissions::MATURITY_MANAGE));
        $this->assertTrue(RolePermissions::allows($quality, RolePermissions::QUESTIONNAIRES_MANAGE));
        $this->assertFalse(RolePermissions::allows($quality, RolePermissions::AREAS_MANAGE));
        $this->assertTrue(RolePermissions::allows($auditor, RolePermissions::AUDIT_VIEW));
        $this->assertFalse(RolePermissions::allows($auditor, RolePermissions::INITIATIVES_MANAGE));
        $this->assertSame(
            [RolePermissions::DASHBOARD_VIEW],
            RolePermissions::permissionsFor($visitor),
        );
        $this->assertSame([], RolePermissions::permissionsFor($unknown));
    }

    public function test_area_scoped_roles_cannot_access_an_unassigned_area(): void
    {
        $owner = $this->userWithRole('Data Owner / Data Steward');
        $area = Area::create([
            'organizacao_id' => $owner->organizacao_id,
            'user_id' => $owner->id,
            'nome' => 'Área atribuída',
        ]);
        $owner->update(['area_id' => $area->id]);
        $otherArea = Area::create([
            'organizacao_id' => $owner->organizacao_id,
            'user_id' => $owner->id,
            'nome' => 'Outra área',
        ]);
        $cdo = $this->userWithRole('CDO / Comitê de Governança');

        $this->assertTrue(RolePermissions::canAccessArea($owner, $area->id));
        $this->assertFalse(RolePermissions::canAccessArea($owner, $otherArea->id));
        $this->assertFalse(RolePermissions::canAccessArea(
            $this->userWithRole('Engenharia/Ciência de Dados'),
            $area->id,
        ));
        $this->assertTrue(RolePermissions::canAccessArea($cdo, $otherArea->id));

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/catalog')
            ->assertOk()
            ->assertJsonCount(1, 'areas')
            ->assertJsonPath('areas.0.id', $area->id);

        $this->postJson('/api/domains', [
            'area_id' => $otherArea->id,
            'name' => 'Área proibida',
            'description' => 'Deve ser bloqueada',
        ])->assertForbidden();
    }

    public function test_visitor_can_access_dashboard_but_not_catalog(): void
    {
        $visitor = $this->userWithRole('Visitante');

        $this->actingAs($visitor, 'sanctum')
            ->getJson('/api/dashboard')
            ->assertOk();

        $this->getJson('/api/catalog')->assertForbidden();
    }

    public function test_engineering_can_manage_ai_but_cannot_manage_maturity(): void
    {
        $engineering = $this->userWithRole('Engenharia/Ciência de Dados');

        $this->actingAs($engineering, 'sanctum')
            ->postJson('/api/ai-systems', [])
            ->assertStatus(422);

        $this->postJson('/api/maturity/assessments', [])->assertForbidden();
    }

    public function test_auditor_can_read_policies_but_cannot_create_them(): void
    {
        $auditor = $this->userWithRole('Auditoria');

        $this->actingAs($auditor, 'sanctum')
            ->getJson('/api/policies')
            ->assertOk();

        $this->postJson('/api/policies', [])->assertForbidden();
    }

    private function userWithRole(string $roleName): User
    {
        $role = Papel::factory()->create(['nome' => $roleName]);

        return User::factory()->create([
            'papel_id' => $role->id,
            'ativo' => true,
        ]);
    }
}
