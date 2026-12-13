<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ativos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('area_id')->constrained('areas');
            $table->foreignId('dominio_id')->constrained('dominios');
            $table->foreignId('user_id')->constrained('users');
            $table->enum('criticidade', ['Baixa', 'Media', 'Alta', 'Critica']);
            $table->enum('sensibilidade', ['Publico', 'Interno', 'Confidencial', 'Sensivel']);
            $table->enum('tipo', ['Banco de Dados', 'Arquivo', 'Sistema', 'Documento', 'API']);
            $table->string('finalidade');
            $table->string('retencao');
            $table->string('base_legal');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ativos');
    }
};
