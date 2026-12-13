<?php

namespace Tests\Feature;

use App\Models\Papel;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private string $password = 'password';

    protected function setUp(): void
    {
        parent::setUp();

        $papel = Papel::factory()->create(['nome' => 'CDO / Comitê de Governança']);

        $this->user = User::factory()->create([
            'email' => 'auth@example.com',
            'password' => $this->password,
            'papel_id' => $papel->id,
        ]);
    }

    public function test_login_valido_retorna_token_e_usuario(): void
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => $this->user->email,
            'password' => $this->password,
        ]);

        $response->assertOk()
            ->assertJsonStructure(['access_token', 'user' => ['id', 'name', 'email']])
            ->assertJsonPath('user.email', $this->user->email);
    }

    public function test_login_com_credenciais_invalidas_retorna_401(): void
    {
        $this->postJson('/api/auth/login', [
            'email' => $this->user->email,
            'password' => 'senha-errada',
        ])->assertUnauthorized();
    }

    public function test_me_autenticado_retorna_usuario(): void
    {
        $token = $this->user->createToken('bff-access-token')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonStructure(['user' => ['permissions']])
            ->assertJsonPath('user.email', $this->user->email);
    }

    public function test_me_sem_token_retorna_401(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_logout_revoga_token(): void
    {
        $token = $this->user->createToken('bff-access-token')->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/auth/logout')
            ->assertNoContent();

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertUnauthorized();
    }
}