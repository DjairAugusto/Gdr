<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sistemas_ia', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizacao_id')->constrained('organizacoes')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('area_id')->nullable()->constrained('areas')->nullOnDelete();
            $table->string('nome');
            $table->string('versao')->nullable();
            $table->string('tipo')->nullable();
            $table->string('estagio')->nullable();
            $table->string('responsavel_tecnico');
            $table->text('finalidade');
            $table->text('fontes_dados')->nullable();
            $table->boolean('usa_dados_pessoais')->default(false);
            $table->enum('nivel_risco', ['Baixo', 'Medio', 'Alto', 'Critico']);
            $table->text('riscos_controles')->nullable();
            $table->enum('status', ['Em Avaliacao', 'Aprovado', 'Restrito', 'Descontinuado'])->default('Em Avaliacao');
            $table->timestamps();
        });

        Schema::create('sistema_ia_ativo', function (Blueprint $table) {
            $table->foreignId('sistema_ia_id')->constrained('sistemas_ia')->cascadeOnDelete();
            $table->foreignId('ativo_id')->constrained('ativos')->cascadeOnDelete();
            $table->primary(['sistema_ia_id', 'ativo_id']);
        });

        Schema::create('politica_versoes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('politica_id')->constrained('politicas')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('versao');
            $table->json('snapshot');
            $table->timestamps();
        });

        Schema::create('eventos_auditoria', function (Blueprint $table) {
            $table->id();
            $table->foreignId('organizacao_id')->constrained('organizacoes')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('acao');
            $table->string('categoria');
            $table->string('recurso');
            $table->unsignedBigInteger('recurso_id')->nullable();
            $table->text('descricao');
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('convites_usuario', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('token_hash')->unique();
            $table->timestamp('expires_at');
            $table->timestamp('accepted_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('eventos_auditoria');
        Schema::dropIfExists('convites_usuario');
        Schema::dropIfExists('politica_versoes');
        Schema::dropIfExists('sistema_ia_ativo');
        Schema::dropIfExists('sistemas_ia');
    }
};
