<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('iniciativas', function (Blueprint $table) {
            $table->foreignId('area_id')->nullable()->constrained('areas')->nullOnDelete();
            $table->string('responsavel')->nullable();
            $table->date('data_inicio')->nullable();
        });

        Schema::table('ativos', function (Blueprint $table) {
            $table->string('nome')->nullable();
            $table->boolean('dados_pessoais')->default(false);
        });

        Schema::table('dimensoes', function (Blueprint $table) {
            $table->text('pergunta')->nullable();
        });

        Schema::table('politicas', function (Blueprint $table) {
            $table->text('objetivo')->nullable();
            $table->text('escopo')->nullable();
            $table->string('responsavel_documento')->nullable();
            $table->string('aprovador_autorizado')->nullable();
            $table->enum('formato_conteudo', ['texto', 'arquivo'])->default('texto');
            $table->longText('conteudo_documento')->nullable();
            $table->string('arquivo_path')->nullable();
            $table->text('observacao_revisao')->nullable();
        });

        Schema::table('questionarios', function (Blueprint $table) {
            $table->foreignId('area_id')->nullable()->constrained('areas')->nullOnDelete();
        });

        Schema::table('perguntas', function (Blueprint $table) {
            $table->boolean('obrigatoria')->default(true);
            $table->unsignedInteger('ordem')->default(0);
            $table->boolean('ativo')->default(true);
        });

        Schema::table('maturidades', function (Blueprint $table) {
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->foreignId('area_id')->nullable()->constrained('areas')->nullOnDelete();
            $table->boolean('ativo')->default(true);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('area_id');
            $table->dropColumn('ativo');
        });

        Schema::table('dimensoes', function (Blueprint $table) {
            $table->dropColumn('pergunta');
        });

        Schema::table('maturidades', function (Blueprint $table) {
            $table->dropConstrainedForeignId('user_id');
        });

        Schema::table('perguntas', function (Blueprint $table) {
            $table->dropColumn(['obrigatoria', 'ordem', 'ativo']);
        });

        Schema::table('questionarios', function (Blueprint $table) {
            $table->dropConstrainedForeignId('area_id');
        });

        Schema::table('politicas', function (Blueprint $table) {
            $table->dropColumn([
                'objetivo',
                'escopo',
                'responsavel_documento',
                'aprovador_autorizado',
                'formato_conteudo',
                'conteudo_documento',
                'arquivo_path',
                'observacao_revisao',
            ]);
        });

        Schema::table('ativos', function (Blueprint $table) {
            $table->dropColumn(['nome', 'dados_pessoais']);
        });

        Schema::table('iniciativas', function (Blueprint $table) {
            $table->dropConstrainedForeignId('area_id');
            $table->dropColumn(['responsavel', 'data_inicio']);
        });
    }
};
