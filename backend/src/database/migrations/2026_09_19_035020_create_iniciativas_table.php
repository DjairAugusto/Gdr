<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('iniciativas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users');
            $table->string('titulo');
            $table->date('prazo');
            $table->enum('status', ['Planejada', 'Em Andamento', 'Concluida', 'Cancelada']);
            $table->enum('prioridade', ['Baixa', 'Media', 'Alta', 'Critica']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('iniciativas');
    }
};
