<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('interopera_ativo', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ativo_origem_id')->constrained('ativos');
            $table->foreignId('ativo_destino_id')->constrained('ativos');
            $table->timestamps();

            $table->unique(['ativo_origem_id', 'ativo_destino_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('interopera_ativo');
    }
};
